import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { User } from "../models/User.js";
import { publicUser } from "../utils/serialize.js";

export const userRoutes = Router();

userRoutes.use(requireAuth);

// Update language preference
userRoutes.patch("/language", async (req, res) => {
  const { language } = req.body;
  if (!language) return res.status(400).json({ error: "Language is required" });

  const validLanguages = ["en", "hi", "es", "fr", "ar"];
  if (!validLanguages.includes(language)) {
    return res.status(400).json({ error: "Invalid language code" });
  }

  req.user.preferredLanguage = language;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Save a note
userRoutes.post("/notes", async (req, res) => {
  const { title, content } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: "Note title is required" });

  req.user.savedNotes.push({
    title: title.trim(),
    content: content || "",
    createdAt: new Date(),
    updatedAt: new Date()
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Delete a note
userRoutes.delete("/notes/:noteId", async (req, res) => {
  req.user.savedNotes.id(req.params.noteId).deleteOne();
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Save a prompt
userRoutes.post("/prompts", async (req, res) => {
  const { title, prompt, mode } = req.body;
  if (!title || !prompt) return res.status(400).json({ error: "Title and prompt are required" });

  req.user.savedPrompts.push({
    title,
    prompt,
    mode: mode || "student",
    createdAt: new Date()
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Delete a prompt
userRoutes.delete("/prompts/:promptId", async (req, res) => {
  req.user.savedPrompts.id(req.params.promptId).deleteOne();
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Save a code snippet
userRoutes.post("/snippets", async (req, res) => {
  const { title, code, language, description } = req.body;
  if (!title || !code) return res.status(400).json({ error: "Title and code are required" });

  req.user.savedCodeSnippets.push({
    title,
    code,
    language: language || "javascript",
    description: description || "",
    createdAt: new Date()
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// Delete a snippet
userRoutes.delete("/snippets/:snippetId", async (req, res) => {
  req.user.savedCodeSnippets.id(req.params.snippetId).deleteOne();
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});
