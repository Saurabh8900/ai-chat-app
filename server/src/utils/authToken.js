import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const cookieName = "qf_token";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.nodeEnv === "production",
  maxAge: 1000 * 60 * 60 * 24 * 7
};

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: "7d"
  });
}

export function setAuthCookie(res, user) {
  res.cookie(cookieName, signToken(user), cookieOptions);
}

export function clearAuthCookie(res) {
  res.clearCookie(cookieName, cookieOptions);
}

export function readToken(req) {
  const header = req.headers.authorization || "";
  return req.cookies?.[cookieName] || header.replace("Bearer ", "");
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
