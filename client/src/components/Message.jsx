import { Bot, User, CheckCheck } from "lucide-react";

export default function Message({ message }) {
  const isUser = message.role === "user";

  // Simple markdown-like formatting (safe for AI-generated content)
  function formatContent(text) {
    if (!text) return "";

    // Protect code blocks first
    const codeBlocks = [];
    let formatted = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre><code>${code}</code></pre>`);
      return `%%CODEBLOCK${idx}%%`;
    });

    // Inline code (protect)
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Bold
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Horizontal rules
    formatted = formatted.replace(/^---$/gm, '<hr/>');

    // Lists (numbered)
    formatted = formatted.replace(/^(\d+\.) /gm, '<br/><strong>$1</strong> ');
    // Lists (bulleted)
    formatted = formatted.replace(/^[-*] /gm, '<br/>• ');

    // Headings
    formatted = formatted.replace(/^### (.+)$/gm, '<br/><strong>$1</strong>');
    formatted = formatted.replace(/^## (.+)$/gm, '<br/><strong>$1</strong>');

    // Newlines to breaks
    formatted = formatted.replace(/\n/g, '<br/>');

    // Restore code blocks
    formatted = formatted.replace(/%%CODEBLOCK(\d+)%%/g, (_, idx) => codeBlocks[parseInt(idx)] || "");

    return formatted;
  }

  return (
    <article className={`message ${isUser ? "from-user" : "from-ai"}`}>
      <div className="message-icon">
        {isUser ? <User size={17} /> : <Bot size={17} />}
      </div>
      <div className="message-body">
        <span className="role-label">
          {isUser ? "You" : "AIQuanta"}
          {!isUser && <CheckCheck size={13} className="check-icon" />}
        </span>
        <div
          className="message-text"
          dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
        />
      </div>
    </article>
  );
}
