import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import passport from "passport";
import { Strategy as AppleStrategy } from "passport-apple";
import fs from "node:fs";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { User } from "../models/User.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authToken.js";
import { publicUser } from "../utils/serialize.js";

// In-memory OTP store (replace with Redis in production)
const otpStore = new Map();

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function sendOTPToConsole(phone, code) {
  console.log(`\n📱 OTP for ${phone}: ${code}\n`);
}

export function authRoutes(googleReady, appleReady) {
  const router = Router();

  // ─── Google OAuth ───────────────────────────────────
  router.get("/google", (req, res, next) => {
    if (!googleReady) return demoLogin(res);
    passport.authenticate("google", {
      scope: ["profile", "email"],
      session: false
    })(req, res, next);
  });

  router.get(
    "/google/callback",
    passport.authenticate("google", {
      session: false,
      failureRedirect: `${env.clientUrl}/login?error=google`
    }),
    (req, res) => {
      setAuthCookie(res, req.user);
      res.redirect(env.clientUrl);
    }
  );

  // ─── Apple Sign In ──────────────────────────────────
  router.get("/apple", (req, res, next) => {
    if (!appleReady) return res.status(400).json({ error: "Apple Sign In is not configured" });
    passport.authenticate("apple", {
      scope: ["name", "email"],
      session: false
    })(req, res, next);
  });

  router.get(
    "/apple/callback",
    passport.authenticate("apple", {
      session: false,
      failureRedirect: `${env.clientUrl}/login?error=apple`
    }),
    (req, res) => {
      setAuthCookie(res, req.user);
      res.redirect(env.clientUrl);
    }
  );

  // ─── Phone OTP ──────────────────────────────────────
  router.post("/phone/send", async (req, res) => {
    const phone = String(req.body.phone || "").trim();
    if (!phone || phone.length < 7) {
      return res.status(400).json({ error: "Valid phone number required" });
    }
    const code = generateOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 min
    otpStore.set(phone, { code, expiresAt });
    sendOTPToConsole(phone, code);
    res.json({ ok: true, message: "OTP sent" });
  });

  router.post("/phone/verify", async (req, res) => {
    const phone = String(req.body.phone || "").trim();
    const code = String(req.body.code || "").trim();
    if (!phone || !code) {
      return res.status(400).json({ error: "Phone and OTP code required" });
    }

    const stored = otpStore.get(phone);
    if (!stored || stored.code !== code || Date.now() > stored.expiresAt) {
      return res.status(401).json({ error: "Invalid or expired OTP" });
    }
    otpStore.delete(phone);

    const name = req.body.name || `User ${phone.slice(-4)}`;
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone, name, provider: "phone" });
    }
    setAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  });

  // ─── Email / Password ───────────────────────────────
  router.get("/dev", async (_req, res) => demoLogin(res));

  router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Account already exists" });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name || email.split("@")[0],
      email,
      passwordHash
    });
    setAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  });

  router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() });
    const ok = user?.passwordHash && (await bcrypt.compare(password || "", user.passwordHash));
    if (!ok) return res.status(401).json({ error: "Invalid email or password" });

    setAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  });

  router.get("/me", requireAuth, (req, res) => {
    res.json({ user: publicUser(req.user) });
  });

  router.post("/logout", (_req, res) => {
    clearAuthCookie(res);
    res.json({ ok: true });
  });

  return router;
}

async function demoLogin(res) {
  if (!env.allowDevLogin) {
    return res.status(400).json({ error: "Google OAuth is not configured" });
  }

  const user = await User.findOneAndUpdate(
    { email: "demo.aiquanta@gmail.com" },
    {
      $set: {
        email: "demo.aiquanta@gmail.com",
        name: "Demo Student",
        provider: "demo"
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  setAuthCookie(res, user);
  res.redirect(env.clientUrl);
}

// ─── Apple Strategy Setup ─────────────────────────────
export function configureAppleAuth() {
  if (!env.appleServiceId || !env.appleTeamId || !env.appleKeyId) return false;
  try {
    let privateKey;
    if (env.applePrivateKeyPath && fs.existsSync(env.applePrivateKeyPath)) {
      privateKey = fs.readFileSync(env.applePrivateKeyPath, "utf8");
    } else {
      privateKey = env.applePrivateKey;
    }
    if (!privateKey) return false;

    passport.use(
      new AppleStrategy(
        {
          clientID: env.appleServiceId,
          teamID: env.appleTeamId,
          keyID: env.appleKeyId,
          privateKey: privateKey,
          callbackURL: `${env.apiUrl}/api/auth/apple/callback`,
          scope: ["name", "email"],
          passReqToCallback: true
        },
        async (_req, _accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            const name = profile.name?.firstName
              ? `${profile.name.firstName} ${profile.name.lastName || ""}`
              : email?.split("@")[0] || "Apple User";

            const query = email ? { email } : { provider: "apple", "apple.sub": profile.id };
            const user = await User.findOneAndUpdate(
              query,
              {
                $set: {
                  name,
                  email,
                  avatar: profile.photos?.[0]?.value || "",
                  provider: "apple",
                  "apple.sub": profile.id || ""
                }
              },
              { new: true, upsert: true, setDefaultsOnInsert: true }
            );
            done(null, user);
          } catch (error) {
            done(error);
          }
        }
      )
    );
    return true;
  } catch {
    return false;
  }
}
