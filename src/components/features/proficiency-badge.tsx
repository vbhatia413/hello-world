import { Badge } from "@/components/ui/badge";
import type { ProficiencyLevel } from "@/types";

const levelConfig: Record<ProficiencyLevel, { variant: "success" | "warning" | "muted"; label: string }> = {
  EXPERT: { variant: "success", label: "Expert" },
  INTERMEDIATE: { variant: "warning", label: "Intermediate" },
  BEGINNER: { variant: "muted", label: "Beginner" },
};

export function ProficiencyBadge({ level }: { level: ProficiencyLevel }) {
  const config = levelConfig[level];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
