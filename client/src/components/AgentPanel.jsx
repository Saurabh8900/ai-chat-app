import { useState } from "react";
import { Play, ArrowRight, Globe, Code2, BookOpen, BarChart3, FileText, Zap } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation.js";

const quickTasks = [
  { id: "website", label: "Quick Agent Tasks", icon: Globe, prompt: "Build a simple HTML/CSS website with a landing page, about section, and contact form. Make it responsive and beautiful." },
  { id: "research", icon: BookOpen, prompt: "Research the latest trends in AI and summarize the key developments from the past year." },
  { id: "study", icon: BarChart3, prompt: "Create a comprehensive study plan for learning JavaScript from beginner to intermediate level in 3 months." },
  { id: "analyze", icon: Code2, prompt: "Write a Python script that analyzes a CSV dataset and generates summary statistics and visualizations." },
  { id: "business", icon: FileText, prompt: "Write a detailed business plan for a SaaS startup that helps small businesses with inventory management." }
];

export default function AgentPanel({ onRunTask, busy }) {
  const { t } = useTranslation();
  const [customTask, setCustomTask] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!customTask.trim() || busy) return;
    onRunTask(customTask);
    setCustomTask("");
  }

  return (
    <aside className="studio">
      <div className="studio-head">
        <span>{t("Agents")}</span>
        <Zap size={18} className="agent-icon" />
      </div>

      <div className="studio-section">
        <strong>{t("Quick Agent Tasks")}</strong>
        <div className="agent-quick-tasks">
          {quickTasks.map((task) => {
            const Icon = task.icon;
            return (
              <button
                key={task.id}
                className="agent-task-btn"
                disabled={busy}
                onClick={() => onRunTask(task.prompt)}
              >
                <Icon size={16} />
                <span>{t(task.label || task.id)}</span>
                <ArrowRight size={14} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="studio-section">
        <strong>{t("Custom Agent Task")}</strong>
        <form className="agent-custom-form" onSubmit={handleSubmit}>
          <textarea
            rows="3"
            placeholder={t("Describe what you want the AI agent to do...")}
            value={customTask}
            onChange={(e) => setCustomTask(e.target.value)}
          />
          <button className="primary-btn small wide" disabled={busy || !customTask.trim()}>
            <Play size={14} />
            {t("Run Agent")}
          </button>
        </form>
      </div>

      <div className="agent-info">
        <p><Zap size={14} /> {t("All free. Powered by AIQuanta.")}</p>
      </div>
    </aside>
  );
}
