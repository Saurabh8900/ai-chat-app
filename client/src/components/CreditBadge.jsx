import { Gauge } from "lucide-react";

export default function CreditBadge({ credits }) {
  return (
    <div className="credit-badge" title="Free credit balance">
      <Gauge size={16} />
      <span>{credits ?? 0} credits</span>
    </div>
  );
}
