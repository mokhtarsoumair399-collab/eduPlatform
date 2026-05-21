import { Schema, model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  streak: number;
  lastLearningDate?: Date;
  preferences: {
    level: "beginner" | "intermediate" | "advanced";
    dailyMinutes: number;
    interests: string[];
  };
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: String,
    googleId: String,
    streak: { type: Number, default: 1 },
    lastLearningDate: Date,
    preferences: {
      level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
      dailyMinutes: { type: Number, default: 35 },
      interests: { type: [String], default: ["React", "Problem solving"] },
    },
  },
  { timestamps: true },
);

userSchema.methods.toJSON = function toJSON() {
  const object = this.toObject();
  delete object.passwordHash;
  return object;
};

export const User = model<IUser>("User", userSchema);
