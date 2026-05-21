import type { CookieOptions, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env, isProduction } from "../config/env.js";

const cookieDomain =
  env.COOKIE_DOMAIN && !["localhost", "127.0.0.1"].includes(env.COOKIE_DOMAIN)
    ? env.COOKIE_DOMAIN
    : undefined;

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  path: "/",
  domain: cookieDomain,
  maxAge: 1000 * 60 * 60 * 24 * 7,
};

export function signAuthToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

export function setAuthCookie(res: Response, userId: string) {
  res.cookie("learnforge_token", signAuthToken(userId), cookieOptions);
}

export function clearAuthCookie(res: Response) {
  res.clearCookie("learnforge_token", cookieOptions);
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as { sub: string };
}
