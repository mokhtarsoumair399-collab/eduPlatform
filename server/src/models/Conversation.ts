import { Schema, model, type Types } from "mongoose";

export interface IMessage {
  role: "user" | "model";
  text: string;
  attachments?: { name: string; mimeType: string; uri?: string }[];
  createdAt: Date;
}

export interface IConversation {
  user: Types.ObjectId;
  title: string;
  messages: IMessage[];
}

const messageSchema = new Schema<IMessage>(
  {
    role: { type: String, enum: ["user", "model"], required: true },
    text: { type: String, required: true },
    attachments: [
      {
        name: String,
        mimeType: String,
        uri: String,
      },
    ],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const conversationSchema = new Schema<IConversation>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "Tutor session" },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true },
);

export const Conversation = model<IConversation>("Conversation", conversationSchema);
