import { AlertTriangle, BadgeCheck, CircleDot, ShieldX } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const toneMap = {
  success: {
    icon: BadgeCheck,
    tone: "success"
  },
  warning: {
    icon: AlertTriangle,
    tone: "warning"
  },
  danger: {
    icon: ShieldX,
    tone: "danger"
  },
  neutral: {
    icon: CircleDot,
    tone: "neutral"
  },
  info: {
    icon: CircleDot,
    tone: "info"
  }
};

export function StatusBadge({ label, tone = "neutral" }) {
  const config = toneMap[tone] || toneMap.neutral;
  const Icon = config.icon;

  return (
    <Badge
      tone={config.tone}
      className="gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 normal-case tracking-normal"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </Badge>
  );
}
