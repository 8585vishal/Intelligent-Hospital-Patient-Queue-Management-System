import { AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import { PriorityLevel } from '../lib/priorityQueue';

interface PriorityBadgeProps {
  priority: PriorityLevel;
}

const PRIORITY_STYLES: Record<
  PriorityLevel,
  {
    container: string;
    icon: typeof AlertTriangle;
    rankLabel: string;
  }
> = {
  Emergency: {
    container: 'bg-red-50 text-red-700 border-red-200',
    icon: AlertTriangle,
    rankLabel: 'P1',
  },
  Urgent: {
    container: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
    rankLabel: 'P2',
  },
  Normal: {
    container: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ShieldCheck,
    rankLabel: 'P3',
  },
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const style = PRIORITY_STYLES[priority];
  const Icon = style.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${style.container}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}
