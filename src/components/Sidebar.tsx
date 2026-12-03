import {
  ClipboardList,
  History,
  LayoutDashboard,
  RotateCcw,
  Stethoscope,
  UserPlus,
  X,
} from 'lucide-react';

export type ActiveView = 'dashboard' | 'register' | 'queue' | 'history';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  waitingCount: number;
  treatedCount: number;
  emergencyCount: number;
  onResetSampleData: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'register', label: 'Register Patient', icon: UserPlus },
  { id: 'queue', label: 'Waiting Queue', icon: ClipboardList },
  { id: 'history', label: 'Treatment History', icon: History },
];

export function Sidebar({
  activeView,
  onSelectView,
  waitingCount,
  treatedCount,
  emergencyCount,
  onResetSampleData,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const getCountText = (id: ActiveView): string | null => {
    if (id === 'queue') return String(waitingCount);
    if (id === 'history') return String(treatedCount);
    return null;
  };

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-semibold text-base tracking-tight text-slate-900 whitespace-nowrap truncate">
            MedQueue Triage
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav aria-label="Main navigation" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const count = getCountText(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600 ${
                isActive
                  ? 'bg-sky-50 text-sky-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`font-mono tabular-nums text-xs ${
                    isActive ? 'text-sky-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Queue Rule Reference & Demo Reset */}
      <div className="border-t border-slate-200 p-4 space-y-4">
        <div className="space-y-2 text-xs text-slate-600">
          <p className="font-semibold text-slate-900">Triage Priority Rule</p>
          <ol className="space-y-1.5 text-slate-600">
            <li className="flex items-center justify-between">
              <span className="text-red-700 font-medium">1. Emergency</span>
              <span className="font-mono tabular-nums text-slate-500">
                {emergencyCount} waiting
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-amber-700 font-medium">2. Urgent</span>
              <span className="text-slate-400">Second</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-emerald-700 font-medium">3. Normal</span>
              <span className="text-slate-400">Third</span>
            </li>
          </ol>
          <p className="text-slate-500 leading-relaxed pt-1">
            Equal priority follows First In, First Out (FIFO) arrival order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetSampleData();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Sample Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Dismiss navigation backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
