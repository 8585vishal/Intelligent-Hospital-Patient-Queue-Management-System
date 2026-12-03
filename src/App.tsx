import { useEffect, useMemo, useState } from 'react';
import { Menu, Play } from 'lucide-react';
import {
  HospitalQueueState,
  NewPatientInput,
  clearTreatmentHistory,
  clearWaitingQueue,
  computeDashboardMetrics,
  createSeededState,
  loadStateFromStorage,
  registerPatient,
  saveStateToStorage,
  treatNextPatient,
} from './lib/priorityQueue';
import { ActiveView, Sidebar } from './components/Sidebar';
import { DashboardStats } from './components/DashboardStats';
import { TreatmentBanner } from './components/TreatmentBanner';
import { PatientRegistrationForm } from './components/PatientRegistrationForm';
import { PatientQueueTable } from './components/PatientQueueTable';
import { TreatmentHistoryTable } from './components/TreatmentHistoryTable';

const VIEW_TITLES: Record<ActiveView, string> = {
  dashboard: 'Dashboard',
  register: 'Register Patient',
  queue: 'Waiting Queue',
  history: 'Treatment History',
};

export default function App() {
  const [queueState, setQueueState] = useState<HospitalQueueState>(() => loadStateFromStorage());
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist every state change to localStorage so data survives page refresh
  useEffect(() => {
    saveStateToStorage(queueState);
  }, [queueState]);

  const metrics = useMemo(() => computeDashboardMetrics(queueState), [queueState]);
  const nextPatient = queueState.waitingQueue[0] ?? null;

  const handleRegisterPatient = (input: NewPatientInput) => {
    const result = registerPatient(queueState, input);
    setQueueState(result.nextState);
    return {
      id: result.insertedPatient.id,
      queuePosition: result.queuePosition,
    };
  };

  const handleTreatNext = () => {
    setQueueState((current) => treatNextPatient(current).nextState);
  };

  const handleClearQueue = () => {
    setQueueState((current) => clearWaitingQueue(current));
  };

  const handleClearHistory = () => {
    setQueueState((current) => clearTreatmentHistory(current));
  };

  const handleResetSampleData = () => {
    const seeded = createSeededState();
    setQueueState({
      ...seeded,
      lastNotice: {
        type: 'reset',
        title: 'Sample Data Restored',
        detail: 'Loaded the 5 demonstration patients (Priya, Amit, Karan, Rahul, Sneha) in priority order.',
        timestamp: seeded.waitingQueue[0]?.registeredAt ?? '',
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        waitingCount={metrics.waitingCount}
        treatedCount={metrics.treatedCount}
        emergencyCount={metrics.emergencyWaitingCount}
        onResetSampleData={handleResetSampleData}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main workspace offset by 256px sidebar on desktop */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Top bar: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">
                Hospital Triage
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {VIEW_TITLES[activeView]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleTreatNext}
            disabled={queueState.waitingQueue.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Treat Next Patient</span>
          </button>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Page Header */}
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
              Intelligent Hospital Patient Queue Management System
            </h1>
            <p className="text-sm text-slate-600">
              Manage incoming hospital patients using a Priority Queue with FIFO ordering for equal urgency levels.
            </p>
          </div>

          {activeView === 'dashboard' && (
            <>
              <DashboardStats metrics={metrics} />

              <TreatmentBanner
                currentlyTreating={queueState.currentlyTreating}
                nextPatient={nextPatient}
                lastNotice={queueState.lastNotice}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 space-y-6">
                  <PatientQueueTable
                    waitingQueue={queueState.waitingQueue}
                    onClearQueue={handleClearQueue}
                    onGoToRegister={() => setActiveView('register')}
                  />

                  <TreatmentHistoryTable
                    treatmentHistory={queueState.treatmentHistory}
                    onClearHistory={handleClearHistory}
                  />
                </div>

                <div className="xl:col-span-4 xl:sticky xl:top-22">
                  <PatientRegistrationForm
                    nextIdNumber={queueState.nextIdNumber}
                    onRegisterPatient={handleRegisterPatient}
                  />
                </div>
              </div>
            </>
          )}

          {activeView === 'register' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <PatientRegistrationForm
                  nextIdNumber={queueState.nextIdNumber}
                  onRegisterPatient={handleRegisterPatient}
                />
              </div>

              <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  How Enqueue Placement Works
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When you submit this form, the system generates a sequential Patient ID and runs{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                    enqueue(patient)
                  </code>{' '}
                  on the Priority Queue.
                </p>
                <dl className="space-y-3 pt-2 border-t border-slate-100 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="font-medium text-red-700">Emergency (Rank 1)</dt>
                    <dd className="text-slate-600 text-right">Inserted ahead of Urgent &amp; Normal</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-medium text-amber-700">Urgent (Rank 2)</dt>
                    <dd className="text-slate-600 text-right">Inserted after Emergency, before Normal</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-medium text-emerald-700">Normal (Rank 3)</dt>
                    <dd className="text-slate-600 text-right">Placed at the rear of the queue</dd>
                  </div>
                </dl>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  Current waiting queue size:{' '}
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {metrics.waitingCount}
                  </span>{' '}
                  patients.
                </p>
              </aside>
            </div>
          )}

          {activeView === 'queue' && (
            <>
              <TreatmentBanner
                currentlyTreating={queueState.currentlyTreating}
                nextPatient={nextPatient}
                lastNotice={queueState.lastNotice}
              />
              <PatientQueueTable
                waitingQueue={queueState.waitingQueue}
                onClearQueue={handleClearQueue}
                onGoToRegister={() => setActiveView('register')}
              />
            </>
          )}

          {activeView === 'history' && (
            <>
              <DashboardStats metrics={metrics} />
              <TreatmentHistoryTable
                treatmentHistory={queueState.treatmentHistory}
                onClearHistory={handleClearHistory}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
