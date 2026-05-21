import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { env } from "../config/env.js";
import { clearAuthCookie, setAuthCookie } from "../lib/auth.js";
import { ApiError, asyncHandler } from "../lib/http.js";
import { User } from "../models/User.js";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(80).optional(),
});

export const register = asyncHandler(async (req, res) => {
  const input = credentialsSchema.extend({ name: z.string().min(2).max(80) }).parse(req.body);
  if (await User.exists({ email: input.email })) {
    throw new ApiError(409, "Email already in use");
  }

  const user = await User.create({
    email: input.email,
    name: input.name,
    passwordHash: await bcrypt.hash(input.password, 12),
  });

  setAuthCookie(res, user.id);
  res.status(201).json({ user });
});

export const login = asyncHandler(async (req, res) => {
  const input = credentialsSchema.pick({ email: true, password: true }).parse(req.body);
  const user = await User.findOne({ email: input.email }).select("+passwordHash");

  if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new ApiError(401, "Incorrect email or password");
  }

  setAuthCookie(res, user.id);
  res.json({ user });
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = z.object({ credential: z.string().min(1) }).parse(req.body);
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(503, "Google OAuth is not configured");
  }

  const ticket = await new OAuth2Client(env.GOOGLE_CLIENT_ID).verifyIdToken({
    idToken: credential,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email || !payload.sub) {
    throw new ApiError(401, "Google profile is incomplete");
  }

  const user = await User.findOneAndUpdate(
    { email: payload.email },
    {
      $setOnInsert: { name: payload.name ?? payload.email.split("@")[0] },
      $set: { googleId: payload.sub },
    },
    { new: true, upsert: true },
  );

  setAuthCookie(res, user.id);
  res.json({ user });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(204).send();
});
