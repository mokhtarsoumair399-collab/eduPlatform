import type { RequestHandler } from "express";
import { ApiError } from "../lib/http.js";
import { verifyAuthToken } from "../lib/auth.js";
import { User } from "../models/User.js";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies.learnforge_token as string | undefined;
    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, "Session expired");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, "Invalid session"));
  }
};
