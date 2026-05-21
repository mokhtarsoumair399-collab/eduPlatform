import { Schema, model, type Types } from "mongoose";

export interface ITopicProgress {
  user: Types.ObjectId;
  topic: string;
  mastery: number;
  minutes: number;
  lastPracticedAt: Date;
}

const topicProgressSchema = new Schema<ITopicProgress>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    topic: { type: String, required: true },
    mastery: { type: Number, min: 0, max: 100, default: 0 },
    minutes: { type: Number, default: 0 },
    lastPracticedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

topicProgressSchema.index({ user: 1, topic: 1 }, { unique: true });

export const TopicProgress = model<ITopicProgress>("TopicProgress", topicProgressSchema);
