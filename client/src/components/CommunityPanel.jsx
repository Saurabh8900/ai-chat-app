import { useState, useEffect } from "react";
import { Flame, Copy, Check, ChevronUp, Share2, MessageSquare } from "lucide-react";
import { api } from "../api/client.js";
import { useTranslation } from "../hooks/useTranslation.js";

// Sample community prompts (initial seeds)
const seedPrompts = [
  { id: "1", title: "Explain Quantum Computing", prompt: "Explain quantum computing like I'm 10 years old. Use analogies and simple terms.", votes: 42, author: "QuantumLearner", mode: "student" },
  { id: "2", title: "Debug React Hook", prompt: "Why is my React useEffect running twice? Explain the issue and provide a fix.", votes: 38, author: "ReactDev", mode: "coding" },
  { id: "3", title: "Investment Strategy", prompt: "Create a beginner's investment strategy for someone with $500/month to invest. Consider index funds, ETFs, and risk management.", votes: 31, author: "FinanceGuru", mode: "finance" },
  { id: "4", title: "Resume Tips", prompt: "Give me 5 tips to make my software engineering resume stand out to top tech companies.", votes: 27, author: "CareerCoach", mode: "career" },
  { id: "5", title: "Startup Idea Validation", prompt: "How do I validate a startup idea before building it? Walk me through the process step by step.", votes: 24, author: "EntrepreneurFirst", mode: "business" }
];

export default function CommunityPanel() {
  const { t } = useTranslation();
  const [prompts, setPrompts] = useState(seedPrompts);
  const [copiedId, setCopiedId] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [newPrompt, setNewPrompt] = useState({ title: "", prompt: "" });

  function handleCopy(prompt) {
    navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleVote(id) {
    setPrompts((current) =>
      current.map((p) => p.id === id ? { ...p, votes: p.votes + 1 } : p)
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!newPrompt.title.trim() || !newPrompt.prompt.trim()) return;
    const entry = {
      id: `user-${Date.now()}`,
      ...newPrompt,
      votes: 1,
      author: "You",
      mode: "student"
    };
    setPrompts((current) => [entry, ...current]);
    setNewPrompt({ title: "", prompt: "" });
    setShowShare(false);
  }

  return (
    <aside className="studio">
      <div className="studio-head">
        <span>{t("Community")}</span>
        <Flame size={18} className="community-icon" />
      </div>

      <button className="secondary-btn wide small" onClick={() => setShowShare(!showShare)}>
        <Share2 size={14} />
        {t("Share your prompt")}
      </button>

      {showShare && (
        <form className="share-form" onSubmit={handleSubmit}>
          <input
            placeholder={t("Title")}
            value={newPrompt.title}
            onChange={(e) => setNewPrompt({ ...newPrompt, title: e.target.value })}
          />
          <textarea
            rows="3"
            placeholder={t("Prompt")}
            value={newPrompt.prompt}
            onChange={(e) => setNewPrompt({ ...newPrompt, prompt: e.target.value })}
          />
          <button className="primary-btn small wide" type="submit">
            {t("Submit")}
          </button>
        </form>
      )}

      <div className="studio-section">
        <strong>{t("Trending Prompts")}</strong>
        <div className="community-list">
          {prompts.map((item) => (
            <div key={item.id} className="community-item">
              <div className="community-vote" onClick={() => handleVote(item.id)}>
                <ChevronUp size={14} />
                <span>{item.votes}</span>
              </div>
              <div className="community-body">
                <strong>{item.title}</strong>
                <p>{item.prompt}</p>
                <div className="community-meta">
                  <span className="author">{item.author}</span>
                  <span className="mode-badge">{item.mode}</span>
                  <button className="tiny-btn" onClick={() => handleCopy(item)}>
                    {copiedId === item.id ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="studio-footer">
        <MessageSquare size={14} />
        <span>{prompts.length} {t("prompts")}</span>
      </div>
    </aside>
  );
}
