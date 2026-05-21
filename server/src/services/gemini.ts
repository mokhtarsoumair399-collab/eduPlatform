import { GoogleGenAI, createPartFromUri, createUserContent } from "@google/genai";
import type { Express } from "express";
import { env } from "../config/env.js";
import { ApiError } from "../lib/http.js";
import type { IMessage } from "../models/Conversation.js";

const tutorPrompt = `You are LearnForge Tutor, a patient Socratic learning coach.
Ask one useful question before giving away a full solution when the learner is stuck.
Prefer small steps, concrete examples, retrieval practice, and kind feedback.
Use uploaded notes when supplied. Never claim to have opened a file you cannot read.
For coding answers, explain the mental model and then show concise code when it helps.`;

function client() {
  if (!env.GEMINI_API_KEY) {
    throw new ApiError(503, "Gemini is not configured. Add GEMINI_API_KEY on the server.");
  }

  return new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

function parseJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced ?? text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  try {
    return JSON.parse(candidate) as T;
  } catch {
    throw new ApiError(502, "Gemini returned an invalid structured response");
  }
}

function studioFailure(error: unknown): never {
  if (error instanceof ApiError) {
    throw error;
  }

  const status =
    typeof error === "object" && error && "status" in error && typeof error.status === "number"
      ? error.status
      : undefined;

  if (status === 401 || status === 403) {
    throw new ApiError(503, "Gemini rejected the server API credentials.");
  }
  if (status === 429) {
    throw new ApiError(429, "Gemini quota or rate limit reached. Try again shortly.");
  }

  throw new ApiError(502, "Gemini could not generate this study material right now.");
}

async function noteParts(files: Express.Multer.File[]) {
  const ai = client();
  const uploads = await Promise.all(
    files.map((file) =>
      ai.files.upload({
        file: file.path,
        config: { mimeType: file.mimetype, displayName: file.originalname },
      }),
    ),
  );

  return uploads.map((file) => ({
    part: createPartFromUri(file.uri ?? "", file.mimeType ?? "application/octet-stream"),
    attachment: {
      name: file.displayName ?? "Uploaded note",
      mimeType: file.mimeType ?? "application/octet-stream",
      uri: file.uri,
    },
  }));
}

function transcript(messages: IMessage[]) {
  return messages
    .slice(-10)
    .map((message) => `${message.role === "model" ? "Tutor" : "Learner"}: ${message.text}`)
    .join("\n");
}

export async function* streamTutorReply(message: string, history: IMessage[], files: Express.Multer.File[]) {
  const ai = client();
  const notes = await noteParts(files);
  const prompt = `Conversation so far:
${transcript(history) || "This is the first turn."}

Learner's newest message:
${message}`;

  const stream = await ai.models.generateContentStream({
    model: env.GEMINI_MODEL,
    contents: createUserContent([prompt, ...notes.map((note) => note.part)]),
    config: {
      systemInstruction: tutorPrompt,
      temperature: 0.55,
    },
  });

  for await (const chunk of stream) {
    if (chunk.text) {
      yield { text: chunk.text, attachments: notes.map((note) => note.attachment) };
    }
  }
}

export async function generateLearningPath(input: {
  goal: string;
  level: string;
  pace: string;
  preferences?: string;
}) {
  const response = await client().models.generateContent({
    model: env.GEMINI_MODEL,
    contents: `Create a practical learning path as JSON for:
goal=${input.goal}; currentLevel=${input.level}; pace=${input.pace}; preferences=${input.preferences ?? "none"}.
Return only an object with title, category, description, level, estimatedHours, and modules.
modules must be an array of 3-5 objects with title, outcome, lessons.
Each lesson needs title, summary, body, videoUrl, resources [{title,url}], and skills.`,
    config: { temperature: 0.35, responseMimeType: "application/json" },
  });

  return parseJson<{
    title: string;
    category: string;
    description: string;
    level: string;
    estimatedHours: number;
    modules: unknown[];
  }>(response.text ?? "{}");
}

export async function generateStudioArtifact(input: {
  source: string;
  mode: string;
  depth: string;
}) {
  try {
    const response = await client().models.generateContent({
      model: env.GEMINI_MODEL,
      contents: `Transform the learning source into a ${input.mode}.
Depth: ${input.depth}. Source:
${input.source}

Return JSON with title, markdown, keyIdeas (array), flashcards (array of {front,back}),
mindMap (array of {label, children}), practiceProblems (array), and quiz (array of {question,answer}).`,
      config: { temperature: 0.5, responseMimeType: "application/json" },
    });

    return parseJson<Record<string, unknown>>(response.text ?? "{}");
  } catch (error) {
    return studioFailure(error);
  }
}

export async function summarizeYoutube(url: string, depth: string) {
  const response = await client().models.generateContent({
    model: env.GEMINI_MODEL,
    contents: `Summarize this YouTube learning video from the URL and any accessible metadata:
${url}
Depth: ${depth}.
If the video's content is unavailable, say so clearly and provide a study checklist based only on the title/context available.
Return JSON with title, summary, timeline (array), takeaways (array), and exercises (array).`,
    config: { temperature: 0.35, responseMimeType: "application/json" },
  });

  return parseJson<Record<string, unknown>>(response.text ?? "{}");
}

export async function generateQuiz(input: { topic: string; level: string; weakTopics: string[] }) {
  const response = await client().models.generateContent({
    model: env.GEMINI_MODEL,
    contents: `Create an adaptive quiz for topic=${input.topic}, level=${input.level}.
Weak topics to emphasize: ${input.weakTopics.join(", ") || "none"}.
Return JSON with topic, difficulty, and questions.
questions must contain 6 items mixing multiple-choice, open-ended, and coding questions.
Every question needs type, prompt, options when relevant, answer, explanation, and topic.`,
    config: { temperature: 0.4, responseMimeType: "application/json" },
  });

  return parseJson<{
    topic: string;
    difficulty: string;
    questions: {
      type: "multiple-choice" | "open-ended" | "coding";
      prompt: string;
      options?: string[];
      answer: string;
      explanation: string;
      topic: string;
    }[];
  }>(response.text ?? "{}");
}

export async function generateRecommendations(context: string) {
  if (!env.GEMINI_API_KEY) {
    return [
      "Complete one focused lesson and recall the key idea from memory.",
      "Practice the weakest topic for 15 minutes before adding new material.",
      "Save one resource worth revisiting tomorrow.",
    ];
  }

  const response = await client().models.generateContent({
    model: env.GEMINI_MODEL,
    contents: `Give three crisp next lessons or skills for this learner context: ${context}.
Return JSON only as {"recommendations":["..."]}.`,
    config: { temperature: 0.45, responseMimeType: "application/json" },
  });

  return parseJson<{ recommendations: string[] }>(response.text ?? "{}").recommendations;
}
