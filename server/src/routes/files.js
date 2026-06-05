import path from "node:path";
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { upload } from "../middleware/upload.js";
import { FileAsset } from "../models/FileAsset.js";
import { publicFile } from "../utils/serialize.js";

export const fileRoutes = Router();

fileRoutes.use(requireAuth);

fileRoutes.post("/", upload.array("files"), async (req, res) => {
  const chatId = req.body.chatId || null;
  const records = await Promise.all(
    (req.files || []).map((file) =>
      FileAsset.create({
          name: file.originalname,
          mime: file.mimetype,
          size: file.size,
          path: file.path,
          chatId,
          userId: req.user._id
      })
    )
  );

  res.json({ files: records.map(publicFile) });
});

fileRoutes.get("/:id", async (req, res) => {
  const file = await FileAsset.findOne({ _id: req.params.id, userId: req.user._id });

  if (!file) return res.status(404).json({ error: "File not found" });
  res.sendFile(path.resolve(file.path));
});

fileRoutes.delete("/:id", async (req, res) => {
  await FileAsset.deleteOne({ _id: req.params.id, userId: req.user._id });
  res.json({ ok: true });
});
