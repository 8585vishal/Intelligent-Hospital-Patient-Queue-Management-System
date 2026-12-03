import { DashboardMetrics } from '../lib/priorityQueue';

interface DashboardStatsProps {
  metrics: DashboardMetrics;
}

export function DashboardStats({ metrics }: DashboardStatsProps) {
  const items = [
    {
      id: 'total-registered',
      label: 'Total Registered',
      value: metrics.totalRegistered,
      subtext: 'Waiting + treated patients',
      accentClass: 'text-slate-900',
    },
    {
      id: 'waiting-patients',
      label: 'Waiting Patients',
      value: metrics.waitingCount,
      subtext: `${metrics.emergencyWaitingCount} emergency · ${metrics.urgentWaitingCount} urgent · ${metrics.normalWaitingCount} normal`,
      accentClass: 'text-sky-700',
    },
    {
      id: 'treated-patients',
      label: 'Treated Patients',
      value: metrics.treatedCount,
      subtext: 'Completed consultations',
      accentClass: 'text-emerald-700',
    },
    {
      id: 'emergency-patients',
      label: 'Emergency Patients',
      value: metrics.emergencyWaitingCount,
      subtext: 'Immediate priority in queue',
      accentClass: metrics.emergencyWaitingCount > 0 ? 'text-red-700' : 'text-slate-900',
    },
  ];

  return (
    <section aria-label="Hospital queue summary metrics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        {items.map((item) => (
          <div
            key={item.id}
            data-testid={`metric-${item.id}`}
            className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-1.5"
          >
            <span className="text-xs sm:text-sm font-medium text-slate-600">{item.label}</span>
            <p className={`text-2xl sm:text-3xl font-semibold tracking-tight font-mono tabular-nums ${item.accentClass}`}>
              {item.value}
            </p>
            <p className="text-xs text-slate-500">{item.subtext}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
