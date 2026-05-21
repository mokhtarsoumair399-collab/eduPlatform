import { Schema, model, type Types } from "mongoose";

export interface IBookmark {
  user: Types.ObjectId;
  title: string;
  url: string;
  kind: "lesson" | "resource" | "chat" | "video";
  note?: string;
}

const bookmarkSchema = new Schema<IBookmark>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    url: { type: String, required: true },
    kind: { type: String, enum: ["lesson", "resource", "chat", "video"], default: "resource" },
    note: String,
  },
  { timestamps: true },
);

export const Bookmark = model<IBookmark>("Bookmark", bookmarkSchema);
