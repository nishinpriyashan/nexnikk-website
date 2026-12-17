import React from "react";
import {
  Globe,
  Smartphone,
  Code2,
  Workflow,
  Bot,
  Layers,
  Sparkles,
  Share2,
  Film,
  TrendingUp,
  UserCheck,
  LifeBuoy,
  Cpu,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Smartphone,
  Code2,
  Workflow,
  Bot,
  Layers,
  Sparkles,
  Share2,
  Film,
  TrendingUp,
  UserCheck,
  LifeBuoy,
  Cpu,
};

export function ServiceIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Sparkles;
  return <Icon className={className} />;
}
