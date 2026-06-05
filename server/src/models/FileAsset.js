import mongoose from "mongoose";

const fileAssetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    path: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", index: true }
  },
  { timestamps: true }
);

export const FileAsset = mongoose.model("FileAsset", fileAssetSchema);
