import multer from "multer";
import path from "node:path";
import { env } from "../config/env.js";
import { ApiError } from "../lib/http.js";

const allowedTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
]);

export const upload = multer({
  dest: path.resolve("uploads"),
  limits: {
    files: 4,
    fileSize: env.UPLOAD_MAX_MB * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      callback(new ApiError(415, "Unsupported note file type"));
      return;
    }

    callback(null, true);
  },
});
