import { Trash2 } from 'lucide-react';
import { TreatedPatient } from '../lib/priorityQueue';
import { PriorityBadge } from './PriorityBadge';

interface TreatmentHistoryTableProps {
  treatmentHistory: TreatedPatient[];
  onClearHistory?: () => void;
}

export function TreatmentHistoryTable({
  treatmentHistory,
  onClearHistory,
}: TreatmentHistoryTableProps) {
  return (
    <section
      aria-labelledby="treatment-history-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="treatment-history-heading" className="text-lg font-semibold text-slate-900">
            Treatment History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Exact dequeue order of treated patients (highest priority first, FIFO within equal priority)
          </p>
        </div>

        {treatmentHistory.length > 0 && onClearHistory && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {treatmentHistory.length === 0 ? (
        <div className="px-6 py-10 text-center space-y-1.5" data-testid="empty-history-state">
          <p className="text-sm font-medium text-slate-800">No patients treated yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click &ldquo;Treat Next Patient&rdquo; to dequeue the front patient from the Priority Queue and log their treatment here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" data-testid="treatment-history-table">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pl-5 pr-3 whitespace-nowrap">Treated #</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Patient ID</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Patient Name</th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">Age</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Health Problem</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Priority</th>
                <th scope="col" className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Treated At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {treatmentHistory.map((patient) => (
                <tr key={`${patient.id}-${patient.treatmentOrder}`} data-testid="history-row" className="hover:bg-slate-50/80">
                  <td className="py-3.5 pl-5 pr-3 font-mono tabular-nums text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    #{patient.treatmentOrder}
                  </td>
                  <td className="py-3.5 px-3 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                    {patient.id}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                    {patient.name}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {patient.age}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">
                    {patient.problem}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <PriorityBadge priority={patient.priority} />
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                    {patient.treatedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
