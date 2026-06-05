import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, sparse: true, lowercase: true },
    phone: { type: String, sparse: true },
    name: { type: String, required: true },
    avatar: String,
    passwordHash: String,
    provider: { type: String, default: "email" },
    apple: { sub: String },
    role: { type: String, default: "user" },
    // Personal workspace
    savedNotes: [
      {
        title: String,
        content: String,
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
      }
    ],
    savedPrompts: [
      {
        title: String,
        prompt: String,
        mode: String,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    savedCodeSnippets: [
      {
        title: String,
        code: String,
        language: String,
        description: String,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    preferredLanguage: { type: String, default: "en" },
    preferences: {
      voiceEnabled: { type: Boolean, default: false },
      darkMode: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
