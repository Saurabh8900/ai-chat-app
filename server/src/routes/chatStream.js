import { Router } from "express";
import { Chat } from "../models/Chat.js";
import { FileAsset } from "../models/FileAsset.js";
import { Message } from "../models/Message.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { streamAssistant } from "../services/llm.js";
import { searchWeb } from "../services/search.js";
import { publicChat, publicMessage, publicUser } from "../utils/serialize.js";
import { sendEvent, startSse } from "../utils/sse.js";

export const chatStreamRoutes = Router();

chatStreamRoutes.post("/", requireAuth, async (req, res) => {
  const content = String(req.body.message || "").trim();
  const mode = req.body.mode || "student";
  const fileIds = Array.isArray(req.body.fileIds) ? req.body.fileIds : [];
  const language = req.body.language || "en";
  const webSearchEnabled = req.body.webSearch === true;
  if (!content && !fileIds.length) return res.status(400).json({ error: "Empty message" });

  startSse(res);

  try {
    const chat = await resolveChat(req, content, mode);
    const files = await FileAsset.find({ _id: { $in: fileIds }, userId: req.user._id });
    if (files.length) {
      await FileAsset.updateMany({ _id: { $in: files.map((file) => file._id) } }, { chatId: chat._id });
    }
    const userMessage = await Message.create({
      role: "user",
      content,
      attachments: files.map((file) => file._id),
      chatId: chat._id,
      userId: req.user._id
    });

    sendEvent(res, "meta", { chat: publicChat(chat), message: publicMessage(userMessage) });
    const history = await recentMessages(chat._id);

    // Web search - run in parallel with AI streaming if enabled
    let webResults = null;
    if (webSearchEnabled) {
      try {
        webResults = await searchWeb(content);
        sendEvent(res, "webResults", { results: webResults });
      } catch (err) {
        console.error("Web search failed:", err.message);
      }
    }

    let answer = "";
    answer = await streamAssistant({
      messages: history,
      mode,
      files,
      language,
      webResults,
      onToken: (token) => sendEvent(res, "token", { token })
    });

    const assistantMessage = await finishTurn({ req, chat, content, answer, mode });
    sendEvent(res, "done", assistantMessage);
  } catch (error) {
    sendEvent(res, "error", { error: error.message || "Streaming failed" });
  } finally {
    res.end();
  }
});

async function resolveChat(req, content, mode) {
  if (req.body.chatId) {
    const chat = await Chat.findOne({ _id: req.body.chatId, userId: req.user._id });
    if (chat) return chat;
  }

  return Chat.create({
    title: makeTitle(content),
    mode,
    userId: req.user._id
  });
}

async function recentMessages(chatId) {
  const messages = await Message.find({ chatId }).sort({ createdAt: -1 }).limit(16);
  return messages.reverse();
}

async function finishTurn({ req, chat, content, answer, mode }) {
  const [assistantMessage] = await Promise.all([
    Message.create({
      role: "assistant",
      content: answer,
      tokens: 0,
      chatId: chat._id,
      userId: req.user._id
    }),
    Chat.updateOne({ _id: chat._id }, { title: titleFor(chat, content), mode })
  ]);

  return {
    user: publicUser(req.user),
    chat: publicChat({ ...chat.toObject(), title: titleFor(chat, content), mode }),
    message: publicMessage(assistantMessage)
  };
}

function titleFor(chat, content) {
  return chat.title === "New chat" ? makeTitle(content) : chat.title;
}

function makeTitle(content) {
  return content.slice(0, 58) || "New chat";
}
