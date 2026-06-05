import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, default: "" },
    attachments: [{ type: mongoose.Schema.Types.ObjectId, ref: "FileAsset" }],
    tokens: { type: Number, default: 0 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
