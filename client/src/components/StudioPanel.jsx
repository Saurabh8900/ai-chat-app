import { Brain, Download, FileText, GraduationCap, LineChart, MonitorCog, PenTool, Globe, Code2, DollarSign, Heart, Building2, Scale, Target, Palette } from "lucide-react";
import { openDownload } from "../api/client.js";
import { useTranslation } from "../hooks/useTranslation.js";

const modes = [
  { id: "student", label: "Study", icon: GraduationCap, color: "#6ee7b7" },
  { id: "capsule", label: "Capsule", icon: Brain, color: "#a78bfa" },
  { id: "coding", label: "Code", icon: MonitorCog, color: "#60a5fa" },
  { id: "market", label: "Market", icon: LineChart, color: "#f59e0b" },
  { id: "document", label: "Docs", icon: PenTool, color: "#f472b6" },
  { id: "developer", label: "Developer", icon: Code2, color: "#34d399" },
  { id: "finance", label: "Finance", icon: DollarSign, color: "#10b981" },
  { id: "health", label: "Health", icon: Heart, color: "#ef4444" },
  { id: "business", label: "Business", icon: Building2, color: "#6366f1" },
  { id: "legal", label: "Legal", icon: Scale, color: "#8b5cf6" },
  { id: "career", label: "Career", icon: Target, color: "#f97316" },
  { id: "creative", label: "Creative", icon: Palette, color: "#ec4899" }
];

export default function StudioPanel({ mode, setMode, chatId, latestAnswer, webSearch, onToggleWebSearch }) {
  const { t } = useTranslation();

  return (
    <aside className="studio">
      <div className="studio-head">
        <span>{t("Studio")}</span>
      </div>

      {/* Web Search Toggle */}
      <button
        className={`web-search-toggle ${webSearch ? "active" : ""}`}
        onClick={onToggleWebSearch}
        title={t("Search the web for real-time answers")}
      >
        <Globe size={16} />
        <span>{t("Web Search")}</span>
      </button>

      <div className="studio-section">
        <strong>{t("Mode")}</strong>
        <div className="mode-grid">
          {modes.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`mode-btn ${mode === item.id ? "active" : ""}`}
                style={mode === item.id ? { borderColor: item.color, color: item.color } : {}}
                onClick={() => setMode(item.id)}
                title={item.label}
              >
                <Icon size={15} />
                <span>{t(item.label)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="studio-section">
        <strong>{t("Latest answer")}</strong>
        <p>{latestAnswer || t("No answer selected yet.")}</p>
      </div>

      <div className="studio-section">
        <strong>{t("Export")}</strong>
        <div className="export-row">
          <button disabled={!chatId} onClick={() => openDownload(`/exports/chat/${chatId}/pdf`)}>
            <FileText size={16} />
            {t("PDF")}
          </button>
          <button disabled={!chatId} onClick={() => openDownload(`/exports/chat/${chatId}/docx`)}>
            <Download size={16} />
            {t("Word")}
          </button>
        </div>
      </div>

      <div className="studio-footer">
        <p>{t("All free. Powered by AIQuanta.")}</p>
      </div>
    </aside>
  );
}
