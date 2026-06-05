import { Paperclip, Send, X, Globe, Mic, MicOff } from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { useTranslation } from "../hooks/useTranslation.js";

export default function Composer({ busy, onSend, webSearch, onToggleWebSearch }) {
  const { t } = useTranslation();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  async function submit(event) {
    event.preventDefault();
    if (busy || (!content.trim() && !files.length)) return;
    await onSend({ content, files });
    setContent("");
    setFiles([]);
  }

  function removeFile(index) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  const startListening = useCallback(() => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");
      setContent((prev) => prev + transcript);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setListening(false);
  }, []);

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(e);
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      {!!files.length && (
        <div className="file-row">
          {files.map((file, index) => (
            <span className="file-chip" key={`${file.name}-${index}`}>
              {file.name}
              <button type="button" title="Remove file" onClick={() => removeFile(index)}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="compose-tools">
        <button
          type="button"
          className={`tool-btn ${webSearch ? "active" : ""}`}
          onClick={onToggleWebSearch}
          title={t("Search the web for real-time answers")}
        >
          <Globe size={16} />
          <span>{t("Web Search")}</span>
        </button>
      </div>
      <div className="compose-row">
        <label className="icon-btn attach" title={t("Attach files")}>
          <Paperclip size={18} />
          <input
            multiple
            type="file"
            onChange={(event) => setFiles([...event.target.files])}
          />
        </label>
        <textarea
          rows="2"
          value={content}
          placeholder={t("Ask anything...")}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className={`voice-btn ${listening ? "active" : ""}`}
          onClick={listening ? stopListening : startListening}
          title={t("Voice")}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <button className="send-btn" title={t("Send")} disabled={busy || (!content.trim() && !files.length)}>
          <Send size={18} />
        </button>
      </div>
      {listening && <div className="listening-indicator">{t("Listening...")}</div>}
    </form>
  );
}
