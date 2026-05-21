import { z } from "zod";
import { asyncHandler } from "../lib/http.js";
import { LearningPath } from "../models/LearningPath.js";
import { generateLearningPath } from "../services/gemini.js";

const catalog = [
  {
    title: "Modern React Foundations",
    category: "Programming",
    description: "Components, hooks, routing, data fetching, and shipping polished interfaces.",
    level: "beginner",
    estimatedHours: 12,
    source: "catalog",
    modules: [
      {
        title: "Mental models",
        outcome: "Think in components and state transitions.",
        lessons: [
          {
            title: "UI as a state machine",
            summary: "Props, state, and events without mystery.",
            body: "Map every screen to the data that changes it. Start with static structure, then add state at the narrowest useful boundary.",
            videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM",
            resources: [{ title: "React Learn", url: "https://react.dev/learn" }],
            skills: ["components", "state"],
          },
        ],
      },
    ],
  },
  {
    title: "Data Science Launchpad",
    category: "Data Science",
    description: "Statistics intuition, Python workflows, visual analysis, and model evaluation.",
    level: "intermediate",
    estimatedHours: 18,
    source: "catalog",
    modules: [],
  },
  {
    title: "Spanish Conversation Sprint",
    category: "Languages",
    description: "Vocabulary loops, listening practice, and confidence-building speaking prompts.",
    level: "beginner",
    estimatedHours: 10,
    source: "catalog",
    modules: [],
  },
] as const;

export const listPaths = asyncHandler(async (req, res) => {
  const owned = await LearningPath.find({ owner: req.user!.id }).sort({ updatedAt: -1 });
  res.json({ catalog, paths: owned });
});

export const createPath = asyncHandler(async (req, res) => {
  const input = z
    .object({
      title: z.string().min(3),
      category: z.string().min(2),
      description: z.string().min(12),
      level: z.string().default("beginner"),
    })
    .parse(req.body);

  const path = await LearningPath.create({ ...input, owner: req.user!.id, source: "user" });
  res.status(201).json({ path });
});

export const createAiPath = asyncHandler(async (req, res) => {
  const input = z
    .object({
      goal: z.string().min(8),
      level: z.string().default("beginner"),
      pace: z.string().default("steady"),
      preferences: z.string().optional(),
    })
    .parse(req.body);

  const generated = await generateLearningPath(input);
  const path = await LearningPath.create({ ...generated, owner: req.user!.id, source: "ai" });
  res.status(201).json({ path });
});
