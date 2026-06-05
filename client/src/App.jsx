import { useEffect, useState } from "react";
import { api, streamChat, uploadFiles } from "./api/client.js";
import ChatPanel from "./components/ChatPanel.jsx";
import Composer from "./components/Composer.jsx";
import Login from "./components/Login.jsx";
import Sidebar from "./components/Sidebar.jsx";
import StudioPanel from "./components/StudioPanel.jsx";
import WorkspacePanel from "./components/WorkspacePanel.jsx";
import AgentPanel from "./components/AgentPanel.jsx";
import CommunityPanel from "./components/CommunityPanel.jsx";
import { useAuth } from "./hooks/useAuth.js";
import { useTranslation } from "./hooks/useTranslation.js";

export default function App() {
  const auth = useAuth();
  const { t } = useTranslation(auth.user?.preferredLanguage || "en");
  const [chats, setChats] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState("student");
  const [latestAnswer, setLatestAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [webSearch, setWebSearch] = useState(false);
  const [activePanel, setActivePanel] = useState("studio"); // studio | workspace | agent | community
  const [webResults, setWebResults] = useState(null);

  useEffect(() => {
    if (auth.user) loadChats();
  }, [auth.user]);

  async function loadChats() {
    const data = await api("/chats");
    setChats(data.chats);
    if (!selectedId && data.chats[0]) openChat(data.chats[0].id);
  }

  async function openChat(id) {
    setSelectedId(id);
    const data = await api(`/chats/${id}`);
    setMessages(data.chat.messages);
    setMode(data.chat.mode || "student");
    const last = [...data.chat.messages].reverse().find((msg) => msg.role === "assistant");
    setLatestAnswer(last?.content || "");
    setWebResults(null);
  }

  async function newChat() {
    const data = await api("/chats", { method: "POST", body: { mode } });
    setChats((current) => [data.chat, ...current]);
    setSelectedId(data.chat.id);
    setMessages([]);
    setLatestAnswer("");
    setWebResults(null);
  }

  async function renameChat(id) {
    const current = chats.find((chat) => chat.id === id);
    const title = window.prompt(t("Rename conversation"), current?.title || "");
    if (!title) return;
    await api(`/chats/${id}`, { method: "PATCH", body: { title } });
    await loadChats();
  }

  async function deleteChat(id) {
    await api(`/chats/${id}`, { method: "DELETE" });
    setChats((current) => current.filter((chat) => chat.id !== id));
    if (id === selectedId) {
      setSelectedId("");
      setMessages([]);
      setLatestAnswer("");
      setWebResults(null);
    }
  }

  async function sendMessage({ content, files, chatId }) {
    setBusy(true);
    setError("");
    setWebResults(null);

    const targetChatId = chatId || selectedId;

    try {
      const uploaded = files.length ? await uploadFiles(files, targetChatId) : { files: [] };
      const userTemp = { id: `user-${Date.now()}`, role: "user", content };
      const aiTemp = { id: `ai-${Date.now()}`, role: "assistant", content: "" };
      setMessages((current) => [...current, userTemp, aiTemp]);

      await streamChat({
        chatId: targetChatId,
        message: content,
        mode,
        fileIds: uploaded.files.map((file) => file.id),
        language: auth.user?.preferredLanguage || "en",
        webSearch
      }, {
        onMeta: ({ chat, message }) => {
          setSelectedId(chat.id);
          setMessages((current) =>
            current.map((msg) => msg.id === userTemp.id ? message : msg)
          );
        },
        onToken: (token) => {
          setMessages((current) =>
            current.map((msg) => msg.id === aiTemp.id ? { ...msg, content: msg.content + token } : msg)
          );
        },
        onWebResults: (data) => {
          setWebResults(data.results);
        },
        onDone: (data) => {
          setLatestAnswer(data.message.content);
          setMessages((current) =>
            current.map((msg) => msg.id === aiTemp.id ? data.message : msg)
          );
        },
        onError: (message) => setError(message)
      });
      await loadChats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleAgentTask(task) {
    setBusy(true);
    setError("");

    // Create a chat for the agent
    const data = await api("/chats", { method: "POST", body: { mode: "developer", title: `Agent: ${task.slice(0, 40)}` } });
    setChats((current) => [data.chat, ...current]);
    setSelectedId(data.chat.id);
    setMessages([]);
    setMode("developer");

    // Pass the chatId directly to avoid race condition with state update
    await sendMessage({ content: task, files: [], chatId: data.chat.id });
  }

  if (auth.loading) return <div className="app-loader">{t("Loading AIQuanta...")}</div>;
  if (!auth.user) {
    return (
      <Login
        onGoogle={auth.loginWithGoogle}
        onLogin={auth.login}
        onRegister={auth.register}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={auth.user}
        chats={chats}
        selectedId={selectedId}
        activePanel={activePanel}
        onNew={newChat}
        onSelect={openChat}
        onRename={renameChat}
        onDelete={deleteChat}
        onLogout={auth.logout}
        onPanelChange={setActivePanel}
        onLanguageChange={(lang) => auth.updateLanguage(lang)}
      />
      <main className="chat-shell">
        <header className="chat-header">
          <div>
            <span className="eyebrow">
              {mode === "student" && "📚 "}
              {mode === "coding" && "💻 "}
              {mode === "capsule" && "🧠 "}
              {mode === "market" && "📈 "}
              {mode === "document" && "📝 "}
              {mode === "vision" && "👁️ "}
              {mode === "developer" && "⚙️ "}
              {mode === "finance" && "💰 "}
              {mode === "health" && "🏥 "}
              {mode === "business" && "🏢 "}
              {mode === "legal" && "⚖️ "}
              {mode === "career" && "🎯 "}
              {mode === "creative" && "🎨 "}
              {t(mode.charAt(0).toUpperCase() + mode.slice(1))} {t("Mode")}
            </span>
            <h1>{chats.find((chat) => chat.id === selectedId)?.title || t("New chat")}</h1>
          </div>
          <div className="header-actions">
            {webSearch && webResults && (
              <span className="confidence-badge" title={t("Answer verified with web search")}>
                🌐 {webResults.length} {t("sources")}
              </span>
            )}
            {error && <span className="error-pill">{error}</span>}
          </div>
        </header>
        <ChatPanel messages={messages} busy={busy} webResults={webResults} />
        <Composer
          busy={busy}
          onSend={sendMessage}
          webSearch={webSearch}
          onToggleWebSearch={() => setWebSearch(!webSearch)}
        />
      </main>
      {activePanel === "studio" && (
        <StudioPanel
          mode={mode}
          setMode={setMode}
          chatId={selectedId}
          latestAnswer={latestAnswer}
          webSearch={webSearch}
          onToggleWebSearch={() => setWebSearch(!webSearch)}
        />
      )}
      {activePanel === "workspace" && (
        <WorkspacePanel user={auth.user} onRefresh={auth.refresh} />
      )}
      {activePanel === "agent" && (
        <AgentPanel onRunTask={handleAgentTask} busy={busy} />
      )}
      {activePanel === "community" && (
        <CommunityPanel />
      )}
    </div>
  );
}
