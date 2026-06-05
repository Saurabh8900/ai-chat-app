export function toId(value) {
  return value?._id?.toString?.() || value?.id || String(value);
}

export function publicUser(user) {
  return {
    id: toId(user),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    preferredLanguage: user.preferredLanguage || "en",
    savedNotes: user.savedNotes || [],
    savedPrompts: user.savedPrompts || [],
    savedCodeSnippets: user.savedCodeSnippets || [],
    preferences: user.preferences || { voiceEnabled: false, darkMode: true }
  };
}

export function publicChat(chat, preview = "Start a new solution") {
  return {
    id: toId(chat),
    title: chat.title,
    mode: chat.mode,
    preview,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt
  };
}

export function publicMessage(message) {
  return {
    id: toId(message),
    role: message.role,
    content: message.content,
    tokens: message.tokens,
    attachments: message.attachments || [],
    createdAt: message.createdAt
  };
}

export function publicFile(file) {
  return {
    id: toId(file),
    name: file.name,
    mime: file.mime,
    size: file.size,
    url: `/api/files/${toId(file)}`
  };
}
