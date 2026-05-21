import { z } from "zod";
import { asyncHandler } from "../lib/http.js";
import { Assessment } from "../models/Assessment.js";
import { Bookmark } from "../models/Bookmark.js";
import { Conversation } from "../models/Conversation.js";
import { LearningPath } from "../models/LearningPath.js";
import { TopicProgress } from "../models/TopicProgress.js";
import { generateRecommendations } from "../services/gemini.js";

export const overview = asyncHandler(async (req, res) => {
  const [topics, courseCount, quizCount] = await Promise.all([
    TopicProgress.find({ user: req.user!.id }).sort({ lastPracticedAt: -1 }),
    LearningPath.countDocuments({ owner: req.user!.id }),
    Assessment.countDocuments({ user: req.user!.id }),
  ]);
  const mastery = topics.length
    ? Math.round(topics.reduce((total, topic) => total + topic.mastery, 0) / topics.length)
    : 0;
  const weakTopics = [...topics].sort((a, b) => a.mastery - b.mastery).slice(0, 3);
  const recommendations = await generateRecommendations(
    `interests=${req.user!.preferences.interests.join(",")}; mastery=${mastery}; weak=${weakTopics.map((topic) => topic.topic).join(",")}`,
  );

  res.json({
    greeting: `Welcome back, ${req.user!.name.split(" ")[0]}`,
    streak: req.user!.streak,
    stats: { courses: courseCount, quizzes: quizCount, mastery },
    topics,
    weeklyActivity: topics.map((topic) => ({
      topic: topic.topic,
      minutes: topic.minutes,
      mastery: topic.mastery,
    })),
    recommendations,
    insight: weakTopics.length
      ? `You are building momentum in ${topics[0]?.topic ?? "your learning path"} and should revisit ${weakTopics[0].topic}.`
      : "Take your first quiz to unlock mastery insights.",
  });
});

export const recordProgress = asyncHandler(async (req, res) => {
  const input = z
    .object({
      topic: z.string().min(2),
      masteryDelta: z.number().min(-20).max(20).default(2),
      minutes: z.number().min(1).max(240).default(10),
    })
    .parse(req.body);
  const progress = await TopicProgress.findOneAndUpdate(
    { user: req.user!.id, topic: input.topic },
    {
      $inc: { mastery: input.masteryDelta, minutes: input.minutes },
      $set: { lastPracticedAt: new Date() },
      $setOnInsert: { user: req.user!.id, topic: input.topic },
    },
    { upsert: true, new: true },
  );
  progress.mastery = Math.max(0, Math.min(100, progress.mastery));
  await progress.save();
  res.status(201).json({ progress });
});

export const search = asyncHandler(async (req, res) => {
  const query = z.string().trim().min(2).parse(req.query.q);
  const filter = { $regex: query, $options: "i" };
  const [paths, conversations, bookmarks] = await Promise.all([
    LearningPath.find({ owner: req.user!.id, $or: [{ title: filter }, { description: filter }] }).limit(6),
    Conversation.find({ user: req.user!.id, $or: [{ title: filter }, { "messages.text": filter }] })
      .select("title updatedAt")
      .limit(6),
    Bookmark.find({ user: req.user!.id, $or: [{ title: filter }, { note: filter }] }).limit(6),
  ]);
  res.json({ paths, conversations, bookmarks });
});

export const listBookmarks = asyncHandler(async (req, res) => {
  res.json({ bookmarks: await Bookmark.find({ user: req.user!.id }).sort({ createdAt: -1 }) });
});

export const createBookmark = asyncHandler(async (req, res) => {
  const input = z
    .object({
      title: z.string().min(2),
      url: z.string().min(1),
      kind: z.enum(["lesson", "resource", "chat", "video"]).default("resource"),
      note: z.string().max(300).optional(),
    })
    .parse(req.body);
  res.status(201).json({ bookmark: await Bookmark.create({ ...input, user: req.user!.id }) });
});
