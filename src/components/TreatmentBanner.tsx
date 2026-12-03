import { CheckCircle2, Info } from 'lucide-react';
import { OperationNotice, Patient, TreatedPatient } from '../lib/priorityQueue';
import { PriorityBadge } from './PriorityBadge';

interface TreatmentBannerProps {
  currentlyTreating: TreatedPatient | null;
  nextPatient: Patient | null;
  lastNotice: OperationNotice | null;
}

export function TreatmentBanner({
  currentlyTreating,
  nextPatient,
  lastNotice,
}: TreatmentBannerProps) {
  return (
    <section aria-live="polite" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Active Treatment / Latest Operation Banner */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        {currentlyTreating ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Currently Treating Patient</span>
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Treated #{currentlyTreating.treatmentOrder} · {currentlyTreating.treatedAt}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-base sm:text-lg font-semibold text-slate-900">
                {currentlyTreating.name}
              </p>
              <span className="text-xs font-mono text-slate-500">{currentlyTreating.id}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-sm text-slate-600 tabular-nums">
                Age {currentlyTreating.age}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-sm text-slate-700">{currentlyTreating.problem}</span>
              <PriorityBadge priority={currentlyTreating.priority} />
            </div>

            {lastNotice && lastNotice.type !== 'dequeue' && (
              <p className="text-xs text-sky-700 pt-1.5 border-t border-slate-100">
                {lastNotice.title} — {lastNotice.detail}
              </p>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-800">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ready for Triage Treatment</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lastNotice
                ? `${lastNotice.title} — ${lastNotice.detail}`
                : 'No patient has been treated yet. Click "Treat Next Patient" in the header to dequeue the highest-priority patient.'}
            </p>
          </>
        )}
      </div>

      {/* Peek Front of Priority Queue */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900">Next in Priority Queue</span>
          <span className="text-xs text-slate-500">Queue Front (Peek)</span>
        </div>

        {nextPatient ? (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold text-slate-900">{nextPatient.name}</span>
              <span className="text-xs font-mono text-slate-500">{nextPatient.id}</span>
              <PriorityBadge priority={nextPatient.priority} />
            </div>
            <p className="text-xs text-slate-600">
              Age {nextPatient.age} · {nextPatient.problem} · Arrival #{nextPatient.arrivalOrder}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Waiting queue is empty. Register a new patient to enqueue them.
          </p>
        )}
      </div>
    </section>
  );
}
