import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

export function configureGoogleAuth() {
  if (!env.googleClientId || !env.googleClientSecret) return false;

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: `${env.apiUrl}/api/auth/google/callback`
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error("Google account has no email"));

          const user = await User.findOneAndUpdate(
            { email },
            {
              $set: {
                name: profile.displayName || email,
                avatar: profile.photos?.[0]?.value || "",
                provider: "google"
              },
              $setOnInsert: { credits: env.defaultCredits }
            },
            {
              new: true,
              upsert: true,
              setDefaultsOnInsert: true
            }
          );
          done(null, user);
        } catch (error) {
          done(error);
        }
      }
    )
  );

  return true;
}
