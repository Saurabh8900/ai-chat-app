import { Router } from "express";
import { Chat } from "../models/Chat.js";
import { Message } from "../models/Message.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { publicChat, publicMessage } from "../utils/serialize.js";

export const chatRoutes = Router();

chatRoutes.use(requireAuth);

chatRoutes.get("/", async (req, res) => {
  const chats = await Chat.find({ userId: req.user._id }).sort({ updatedAt: -1 });
  const shaped = await Promise.all(chats.map(withPreview));
  res.json({ chats: shaped });
});

chatRoutes.post("/", async (req, res) => {
  const chat = await Chat.create({
    title: req.body.title || "New chat",
    mode: req.body.mode || "student",
    userId: req.user._id
  });
  res.json({ chat: publicChat(chat) });
});

chatRoutes.get("/:id", async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });
  if (!chat) return res.status(404).json({ error: "Chat not found" });

  const messages = await Message.find({ chatId: chat._id }).sort({ createdAt: 1 });
  res.json({
    chat: {
      ...publicChat(chat),
      messages: messages.map(publicMessage)
    }
  });
});

chatRoutes.patch("/:id", async (req, res) => {
  const title = String(req.body.title || "").trim().slice(0, 80);
  if (!title) return res.status(400).json({ error: "Title is required" });

  const chat = await Chat.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { title },
    { new: true }
  );
  if (!chat) return res.status(404).json({ error: "Chat not found" });
  res.json({ chat: publicChat(chat) });
});

chatRoutes.delete("/:id", async (req, res) => {
  const chat = await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (chat) await Message.deleteMany({ chatId: chat._id });
  res.json({ ok: true });
});

async function withPreview(chat) {
  const message = await Message.findOne({ chatId: chat._id }).sort({ createdAt: -1 });
  return publicChat(chat, message?.content || "Start a new solution");
}
