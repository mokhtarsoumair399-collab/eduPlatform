import { Router } from "express";
import {
  createArtifact,
  createQuiz,
  createVideoSummary,
  gradeQuiz,
  listConversations,
  streamChat,
} from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

export const aiRoutes = Router();

aiRoutes.use(requireAuth);
aiRoutes.get("/conversations", listConversations);
aiRoutes.post("/chat/stream", upload.array("files", 4), streamChat);
aiRoutes.post("/studio", createArtifact);
aiRoutes.post("/youtube", createVideoSummary);
aiRoutes.post("/quizzes", createQuiz);
aiRoutes.post("/quizzes/:id/grade", gradeQuiz);
