import Badge from '../ui/Badge';
import { ProficiencyLevel } from '../../types';

const levelVariant: Record<ProficiencyLevel, 'success' | 'warning' | 'muted'> = {
  EXPERT: 'success',
  INTERMEDIATE: 'warning',
  BEGINNER: 'muted',
};

export default function ProficiencyBadge({ level, component }: { level: ProficiencyLevel; component: string }) {
  return (
    <Badge variant={levelVariant[level]}>
      {component}: {level}
    </Badge>
  );
}
