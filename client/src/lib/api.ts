import axios from "axios";
import type { User } from "@/types/api";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  withCredentials: true,
});

export async function getSession() {
  return (await api.get<{ user: User }>("/auth/me")).data.user;
}

export async function streamTutor(input: {
  message: string;
  conversationId?: string;
  files: File[];
  onChunk: (text: string, conversationId?: string) => void;
}) {
  const form = new FormData();
  form.append("message", input.message);
  if (input.conversationId) {
    form.append("conversationId", input.conversationId);
  }
  input.files.forEach((file) => form.append("files", file));

  const response = await fetch(`${api.defaults.baseURL}/ai/chat/stream`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!response.ok || !response.body) {
    throw new Error("Tutor stream could not start");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";
    events.forEach((event) => {
      const data = event
        .split("\n")
        .find((line) => line.startsWith("data: "))
        ?.replace("data: ", "");
      if (data) {
        const payload = JSON.parse(data) as { text?: string; conversationId?: string };
        if (payload.text) input.onChunk(payload.text, payload.conversationId);
      }
    });
  }
}
