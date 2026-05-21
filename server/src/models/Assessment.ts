import { Schema, model, type Types } from "mongoose";

export interface IQuestion {
  type: "multiple-choice" | "open-ended" | "coding";
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
  topic: string;
}

export interface IAssessment {
  user: Types.ObjectId;
  topic: string;
  difficulty: string;
  questions: IQuestion[];
  latestScore?: number;
  weakTopics: string[];
}

const questionSchema = new Schema<IQuestion>(
  {
    type: { type: String, enum: ["multiple-choice", "open-ended", "coding"], required: true },
    prompt: { type: String, required: true },
    options: [String],
    answer: { type: String, required: true },
    explanation: { type: String, required: true },
    topic: { type: String, required: true },
  },
  { _id: false },
);

const assessmentSchema = new Schema<IAssessment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    topic: { type: String, required: true },
    difficulty: { type: String, default: "adaptive" },
    questions: { type: [questionSchema], default: [] },
    latestScore: Number,
    weakTopics: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const Assessment = model<IAssessment>("Assessment", assessmentSchema);
