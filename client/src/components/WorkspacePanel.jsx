import { useState } from "react";
import { FileText, Code2, MessageSquare, Plus, Trash2, Copy, Check, Save } from "lucide-react";
import { api } from "../api/client.js";
import { useTranslation } from "../hooks/useTranslation.js";

export default function WorkspacePanel({ user, onRefresh }) {
  const { t } = useTranslation(user?.preferredLanguage || "en");
  const [tab, setTab] = useState("notes");
  const [saving, setSaving] = useState(false);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [showNewNote, setShowNewNote] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const notes = user?.savedNotes || [];
  const prompts = user?.savedPrompts || [];
  const snippets = user?.savedCodeSnippets || [];

  const tabs = [
    { id: "notes", label: t("Notes"), icon: FileText, count: notes.length },
    { id: "prompts", label: t("Saved Prompts"), icon: MessageSquare, count: prompts.length },
    { id: "snippets", label: t("Code Snippets"), icon: Code2, count: snippets.length }
  ];

  async function saveNote() {
    if (!newNote.title.trim()) return;
    setSaving(true);
    try {
      await api("/user/notes", {
        method: "POST",
        body: { title: newNote.title, content: newNote.content }
      });
      setNewNote({ title: "", content: "" });
      setShowNewNote(false);
      onRefresh();
    } catch (err) {
      console.error("Failed to save note:", err);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(noteId) {
    try {
      await api(`/user/notes/${noteId}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error("Failed to delete note:", err);
    }
  }

  function copyPrompt(prompt) {
    navigator.clipboard.writeText(prompt);
    setCopiedId(prompt);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <aside className="studio">
      <div className="studio-head">
        <span>{t("Workspace")}</span>
      </div>

      <nav className="workspace-tabs">
        {tabs.map((tabItem) => {
          const Icon = tabItem.icon;
          return (
            <button
              key={tabItem.id}
              className={`workspace-tab ${tab === tabItem.id ? "active" : ""}`}
              onClick={() => setTab(tabItem.id)}
            >
              <Icon size={15} />
              <span>{tabItem.label}</span>
              {tabItem.count > 0 && <span className="tab-count">{tabItem.count}</span>}
            </button>
          );
        })}
      </nav>

      <div className="workspace-content">
        {tab === "notes" && (
          <div className="workspace-list">
            {showNewNote && (
              <div className="note-editor">
                <input
                  placeholder={t("Title")}
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                />
                <textarea
                  rows="4"
                  placeholder={t("Content")}
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                />
                <div className="note-actions">
                  <button className="primary-btn small" onClick={saveNote} disabled={saving}>
                    <Save size={14} />
                    {t("Save")}
                  </button>
                  <button className="secondary-btn small" onClick={() => setShowNewNote(false)}>
                    {t("Cancel")}
                  </button>
                </div>
              </div>
            )}
            {notes.length === 0 && !showNewNote && (
              <div className="empty-workspace">
                <p>{t("Empty workspace")}</p>
                <p className="hint">{t("Start by saving notes, prompts, or code snippets.")}</p>
              </div>
            )}
            {notes.map((note, idx) => (
              <div key={note._id || idx} className="workspace-item">
                <strong>{note.title}</strong>
                <p>{note.content}</p>
                <div className="item-meta">
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  <button className="tiny-btn" onClick={() => deleteNote(note._id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
            {!showNewNote && (
              <button className="secondary-btn wide small" onClick={() => setShowNewNote(true)}>
                <Plus size={14} />
                {t("New Note")}
              </button>
            )}
          </div>
        )}

        {tab === "prompts" && (
          <div className="workspace-list">
            {prompts.length === 0 && (
              <div className="empty-workspace">
                <p>{t("Empty workspace")}</p>
              </div>
            )}
            {prompts.map((item, idx) => (
              <div key={item._id || idx} className="workspace-item">
                <strong>{item.title}</strong>
                <p className="prompt-text">{item.prompt}</p>
                <div className="item-meta">
                  <span>{item.mode}</span>
                  <button className="tiny-btn" onClick={() => copyPrompt(item.prompt)}>
                    {copiedId === item.prompt ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "snippets" && (
          <div className="workspace-list">
            {snippets.length === 0 && (
              <div className="empty-workspace">
                <p>{t("Empty workspace")}</p>
              </div>
            )}
            {snippets.map((item, idx) => (
              <div key={item._id || idx} className="workspace-item">
                <strong>{item.title}</strong>
                <span className="lang-badge">{item.language}</span>
                <pre><code>{item.code}</code></pre>
                <div className="item-meta">
                  <span>{item.description}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
