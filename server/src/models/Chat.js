import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    title: { type: String, default: "New chat" },
    mode: { type: String, default: "student" },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

export const Chat = mongoose.model("Chat", chatSchema);
