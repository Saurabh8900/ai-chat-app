import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Chat } from "../models/Chat.js";
import { Message } from "../models/Message.js";
import { createDocx, createPdf } from "../services/exporter.js";

export const exportRoutes = Router();

exportRoutes.use(requireAuth);

exportRoutes.get("/chat/:id/pdf", async (req, res) => {
  const chat = await getChat(req.params.id, req.user.id);
  if (!chat) return res.status(404).json({ error: "Chat not found" });

  const pdf = await createPdf(chat);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${safe(chat.title)}.pdf"`);
  res.send(pdf);
});

exportRoutes.get("/chat/:id/docx", async (req, res) => {
  const chat = await getChat(req.params.id, req.user.id);
  if (!chat) return res.status(404).json({ error: "Chat not found" });

  const docx = await createDocx(chat);
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
  res.setHeader("Content-Disposition", `attachment; filename="${safe(chat.title)}.docx"`);
  res.send(docx);
});

async function getChat(id, userId) {
  const chat = await Chat.findOne({ _id: id, userId });
  if (!chat) return null;

  const messages = await Message.find({ chatId: chat._id }).sort({ createdAt: 1 });
  return { title: chat.title, messages };
}

function safe(name) {
  return name.replace(/[^a-z0-9-]+/gi, "-").slice(0, 48) || "aiquanta-chat";
}
