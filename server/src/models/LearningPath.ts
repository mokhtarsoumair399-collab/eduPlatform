import { Schema, model, type Types } from "mongoose";

export interface ILesson {
  title: string;
  summary: string;
  body: string;
  videoUrl?: string;
  resources: { title: string; url: string }[];
  skills: string[];
}

export interface ILearningModule {
  title: string;
  outcome: string;
  lessons: ILesson[];
}

export interface ILearningPath {
  owner?: Types.ObjectId;
  title: string;
  category: string;
  description: string;
  level: string;
  estimatedHours: number;
  modules: ILearningModule[];
  source: "catalog" | "ai" | "user";
}

const resourceSchema = new Schema({ title: String, url: String }, { _id: false });
const lessonSchema = new Schema<ILesson>(
  {
    title: { type: String, required: true },
    summary: { type: String, required: true },
    body: { type: String, required: true },
    videoUrl: String,
    resources: { type: [resourceSchema], default: [] },
    skills: { type: [String], default: [] },
  },
  { _id: false },
);

const moduleSchema = new Schema<ILearningModule>(
  {
    title: { type: String, required: true },
    outcome: { type: String, required: true },
    lessons: { type: [lessonSchema], default: [] },
  },
  { _id: false },
);

const learningPathSchema = new Schema<ILearningPath>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", index: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    level: { type: String, default: "beginner" },
    estimatedHours: { type: Number, default: 8 },
    modules: { type: [moduleSchema], default: [] },
    source: { type: String, enum: ["catalog", "ai", "user"], default: "user" },
  },
  { timestamps: true },
);

export const LearningPath = model<ILearningPath>("LearningPath", learningPathSchema);
