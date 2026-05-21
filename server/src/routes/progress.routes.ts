import { Router } from "express";
import {
  createBookmark,
  listBookmarks,
  overview,
  recordProgress,
  search,
} from "../controllers/progress.controller.js";
import { requireAuth } from "../middleware/auth.js";

export const progressRoutes = Router();

progressRoutes.use(requireAuth);
progressRoutes.get("/overview", overview);
progressRoutes.post("/topics", recordProgress);
progressRoutes.get("/search", search);
progressRoutes.get("/bookmarks", listBookmarks);
progressRoutes.post("/bookmarks", createBookmark);
