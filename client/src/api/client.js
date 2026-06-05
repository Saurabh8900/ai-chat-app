export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API_URL}/api${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {})
    },
    body: isForm || !options.body ? options.body : JSON.stringify(options.body)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

export async function uploadFiles(files, chatId) {
  const form = new FormData();
  [...files].forEach((file) => form.append("files", file));
  if (chatId) form.append("chatId", chatId);
  return api("/files", { method: "POST", body: form });
}

export async function streamChat(payload, handlers) {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    parts.forEach((part) => handleSsePart(part, handlers));
  }
}

function handleSsePart(part, handlers) {
  const event = part.match(/^event: (.+)$/m)?.[1];
  const dataLine = part.match(/^data: (.+)$/m)?.[1];
  if (!event || !dataLine) return;

  const data = JSON.parse(dataLine);
  if (event === "token") handlers.onToken?.(data.token);
  if (event === "meta") handlers.onMeta?.(data);
  if (event === "done") handlers.onDone?.(data);
  if (event === "error") handlers.onError?.(data.error);
  if (event === "webResults") handlers.onWebResults?.(data);
}

export function openDownload(path) {
  window.open(`${API_URL}/api${path}`, "_blank", "noopener,noreferrer");
}
