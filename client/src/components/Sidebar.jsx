import { Edit2, LogOut, MessageSquarePlus, Trash2, Languages, Users, Bot, FileText, Play, BookOpen } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation.js";

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" }
];

export default function Sidebar(props) {
  const { user, chats, selectedId, activePanel, onNew, onSelect, onRename, onDelete, onLogout, onPanelChange, onLanguageChange } = props;
  const { t, language } = useTranslation(user?.preferredLanguage || "en");

  const adminPanels = [
    { id: "studio", label: t("Studio"), icon: Bot },
    { id: "workspace", label: t("Workspace"), icon: FileText },
    { id: "agent", label: t("Agents"), icon: Play },
    { id: "community", label: t("Community"), icon: Users }
  ];

  return (
    <aside className="sidebar">
      <div className="side-top">
        <div className="brand-mark compact">
          <Bot size={20} />
          <span>AIQuanta</span>
        </div>
        <button className="icon-btn" title="New chat" onClick={onNew}>
          <MessageSquarePlus size={18} />
        </button>
      </div>

      {/* Panel Navigation */}
      <nav className="panel-nav">
        {adminPanels.map((panel) => {
          const Icon = panel.icon;
          return (
            <button
              key={panel.id}
              className={`panel-btn ${activePanel === panel.id ? "active" : ""}`}
              onClick={() => onPanelChange(panel.id)}
            >
              <Icon size={16} />
              <span>{panel.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="free-badge">
        <BookOpen size={14} />
        <span>{t("Free - No limits")}</span>
      </div>

      {/* Language Selector */}
      <div className="language-selector">
        <Languages size={14} />
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>{lang.label}</option>
          ))}
        </select>
      </div>

      <strong className="chat-list-heading">Chats</strong>
      <nav className="chat-list">
        {chats.map((chat) => (
          <div key={chat.id} className={`chat-link ${chat.id === selectedId ? "active" : ""}`}>
            <button className="chat-main" onClick={() => onSelect(chat.id)}>
              <strong>{chat.title}</strong>
              <span>{chat.preview}</span>
            </button>
            <button className="tiny-btn" title="Rename" onClick={() => onRename(chat.id)}>
              <Edit2 size={14} />
            </button>
            <button className="tiny-btn" title="Delete" onClick={() => onDelete(chat.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </nav>

      <div className="user-box">
        {user?.avatar ? <img src={user.avatar} alt="" /> : <div className="avatar">{user?.name?.[0]}</div>}
        <div>
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>
        <button className="icon-btn ghost" title="Sign out" onClick={onLogout}>
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
}
