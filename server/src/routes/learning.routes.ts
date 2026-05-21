import { Router } from "express";
import { createAiPath, createPath, listPaths } from "../controllers/learning.controller.js";
import { requireAuth } from "../middleware/auth.js";

export const learningRoutes = Router();

learningRoutes.use(requireAuth);
learningRoutes.get("/", listPaths);
learningRoutes.post("/", createPath);
learningRoutes.post("/generate", createAiPath);
