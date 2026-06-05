import { Bot, Loader2, Globe, ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";
import Message from "./Message.jsx";
import { useTranslation } from "../hooks/useTranslation.js";

export default function ChatPanel({ messages, busy, webResults }) {
  const { t } = useTranslation();
  const bottomRef = useRef(null);
  const containerRef = useRef(null);

  // Auto-scroll only when user is near the bottom (avoids interrupting reading)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 200;
    if (nearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, busy]);

  if (!messages.length) {
    return (
      <section className="empty-chat">
        <Bot size={48} />
        <h2>{t("Ask anything that needs a real solution.")}</h2>
        <p>{t("Study doubts, code errors, images, reports, market ideas, or career tasks.")}</p>
        <div className="quick-actions">
          <span className="qa-chip" onClick={() => document.querySelector("textarea")?.focus()}>
            💻 {t("Write code")}
          </span>
          <span className="qa-chip" onClick={() => document.querySelector("textarea")?.focus()}>
            📚 {t("Explain concept")}
          </span>
          <span className="qa-chip" onClick={() => document.querySelector("textarea")?.focus()}>
            📝 {t("Write document")}
          </span>
          <span className="qa-chip" onClick={() => document.querySelector("textarea")?.focus()}>
            🧮 {t("Solve problem")}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="messages" ref={containerRef}>
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}

      {/* Web search results */}
      {webResults && webResults.length > 0 && !busy && (
        <div className="web-results-summary">
          <div className="web-results-header">
            <Globe size={16} />
            <span>Found {webResults.length} sources</span>
          </div>
          <div className="web-results-list">
            {webResults.slice(0, 3).map((result, i) => (
              <a key={i} href={result.url} target="_blank" rel="noopener noreferrer" className="web-result-item">
                <ExternalLink size={12} />
                <span>{result.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {busy && (
        <div className="thinking">
          <Loader2 size={18} />
          {t("Working")}
        </div>
      )}
      <div ref={bottomRef} />
    </section>
  );
}
