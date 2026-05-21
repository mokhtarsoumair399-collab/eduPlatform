import { promises as fs } from "node:fs";
import { z } from "zod";
import { asyncHandler } from "../lib/http.js";
import { Assessment } from "../models/Assessment.js";
import { Conversation } from "../models/Conversation.js";
import { TopicProgress } from "../models/TopicProgress.js";
import {
  generateQuiz,
  generateStudioArtifact,
  streamTutorReply,
  summarizeYoutube,
} from "../services/gemini.js";

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ user: req.user!.id })
    .select("title updatedAt messages")
    .sort({ updatedAt: -1 })
    .limit(12);
  res.json({ conversations });
});

export const streamChat = asyncHandler(async (req, res) => {
  const input = z
    .object({
      message: z.string().min(1).max(6000),
      conversationId: z.string().optional(),
    })
    .parse(req.body);
  const files = req.files as Express.Multer.File[] | undefined;

  const conversation =
    (input.conversationId &&
      (await Conversation.findOne({ _id: input.conversationId, user: req.user!.id }))) ||
    (await Conversation.create({
      user: req.user!.id,
      title: input.message.slice(0, 54),
    }));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let answer = "";
  let attachments: { name: string; mimeType: string; uri?: string }[] = [];
  try {
    for await (const chunk of streamTutorReply(input.message, conversation.messages, files ?? [])) {
      answer += chunk.text;
      attachments = chunk.attachments;
      res.write(`data: ${JSON.stringify({ text: chunk.text, conversationId: conversation.id })}\n\n`);
    }

    conversation.messages.push(
      { role: "user", text: input.message, attachments, createdAt: new Date() },
      { role: "model", text: answer || "I need another moment to reason through that.", createdAt: new Date() },
    );
    await conversation.save();
    res.write(`event: done\ndata: ${JSON.stringify({ conversationId: conversation.id })}\n\n`);
  } finally {
    await Promise.all((files ?? []).map((file) => fs.unlink(file.path).catch(() => undefined)));
    res.end();
  }
});

export const createArtifact = asyncHandler(async (req, res) => {
  const input = z
    .object({
      source: z.string().min(12).max(18000),
      mode: z.enum(["explanation", "summary", "mind-map", "flashcards", "practice"]),
      depth: z.enum(["eli15", "advanced"]).default("eli15"),
    })
    .parse(req.body);
  res.json({ artifact: await generateStudioArtifact(input) });
});

export const createVideoSummary = asyncHandler(async (req, res) => {
  const input = z
    .object({ url: z.string().url(), depth: z.enum(["eli15", "advanced"]).default("eli15") })
    .parse(req.body);
  res.json({ summary: await summarizeYoutube(input.url, input.depth) });
});

export const createQuiz = asyncHandler(async (req, res) => {
  const input = z
    .object({ topic: z.string().min(2), level: z.string().default("adaptive") })
    .parse(req.body);
  const weakTopics = (
    await TopicProgress.find({ user: req.user!.id }).sort({ mastery: 1 }).limit(3).select("topic")
  ).map((topic) => topic.topic);
  const generated = await generateQuiz({ ...input, weakTopics });
  const assessment = await Assessment.create({ user: req.user!.id, ...generated, weakTopics });
  res.status(201).json({ assessment });
});

export const gradeQuiz = asyncHandler(async (req, res) => {
  const input = z
    .object({
      answers: z.array(z.string()),
    })
    .parse(req.body);
  const assessment = await Assessment.findOne({ _id: req.params.id, user: req.user!.id });
  if (!assessment) {
    res.status(404).json({ message: "Quiz not found" });
    return;
  }

  const feedback = assessment.questions.map((question, index) => {
    const answer = input.answers[index] ?? "";
    const exact = answer.trim().toLowerCase() === question.answer.trim().toLowerCase();
    const contains = question.type !== "multiple-choice" && answer.toLowerCase().includes(question.answer.toLowerCase().slice(0, 18));
    return {
      correct: exact || contains,
      explanation: question.explanation,
      answer: question.answer,
      topic: question.topic,
    };
  });
  const score = Math.round((feedback.filter((item) => item.correct).length / feedback.length) * 100);
  assessment.latestScore = score;
  assessment.weakTopics = feedback.filter((item) => !item.correct).map((item) => item.topic);
  await assessment.save();

  await Promise.all(
    feedback.map((item) =>
      TopicProgress.findOneAndUpdate(
        { user: req.user!.id, topic: item.topic },
        {
          $inc: { mastery: item.correct ? 6 : -2, minutes: 4 },
          $set: { lastPracticedAt: new Date() },
          $setOnInsert: { topic: item.topic, user: req.user!.id },
        },
        { upsert: true, new: true },
      ),
    ),
  );

  res.json({ score, feedback });
});
