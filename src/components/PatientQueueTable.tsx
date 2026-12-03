import { useMemo, useState } from 'react';
import { Search, Trash2, UserPlus } from 'lucide-react';
import { Patient, PriorityLevel } from '../lib/priorityQueue';
import { PriorityBadge } from './PriorityBadge';

type FilterPriority = 'All' | PriorityLevel;

interface PatientQueueTableProps {
  waitingQueue: Patient[];
  onClearQueue: () => void;
  onGoToRegister?: () => void;
}

const FILTER_OPTIONS: FilterPriority[] = ['All', 'Emergency', 'Urgent', 'Normal'];

export function PatientQueueTable({
  waitingQueue,
  onClearQueue,
  onGoToRegister,
}: PatientQueueTableProps) {
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return waitingQueue
      .map((patient, index) => ({ patient, position: index + 1 }))
      .filter(({ patient }) => {
        if (priorityFilter !== 'All' && patient.priority !== priorityFilter) {
          return false;
        }
        if (!query) {
          return true;
        }
        return (
          patient.name.toLowerCase().includes(query) ||
          patient.id.toLowerCase().includes(query) ||
          patient.problem.toLowerCase().includes(query)
        );
      });
  }, [waitingQueue, priorityFilter, searchQuery]);

  const handleConfirmClear = () => {
    onClearQueue();
    setConfirmClear(false);
  };

  return (
    <section
      aria-labelledby="waiting-queue-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Header & Operations */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="waiting-queue-heading" className="text-lg font-semibold text-slate-900">
              Patient Waiting Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ordered by Emergency, Urgent, then Normal (FIFO within same priority)
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={waitingQueue.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-red-600"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Clear Queue</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5">
                <span className="text-xs font-medium text-red-800 whitespace-nowrap">
                  Clear all {waitingQueue.length}?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter tabs & live search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter waiting queue by priority"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = priorityFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPriorityFilter(option)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="queue-search" className="sr-only">
              Search waiting patients
            </label>
            <input
              id="queue-search"
              type="search"
              placeholder="Search ID, name, or problem..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/15"
            />
          </div>
        </div>
      </div>

      {/* Table or Empty State */}
      {waitingQueue.length === 0 ? (
        <div className="px-6 py-12 text-center space-y-3" data-testid="empty-queue-state">
          <p className="text-sm font-semibold text-slate-900">No patients waiting in queue</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            All patients have been treated or the waiting queue has been cleared. Register a new patient to enqueue them by urgency level.
          </p>
          {onGoToRegister && (
            <button
              type="button"
              onClick={onGoToRegister}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 transition-colors whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Register First Patient</span>
            </button>
          )}
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="px-6 py-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">No matching patients found</p>
          <p className="text-xs text-slate-500">
            Try clearing your search query or switching the priority filter back to All.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" data-testid="waiting-queue-table">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pl-5 pr-3 whitespace-nowrap">Order</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Patient ID</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Patient Name</th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">Age</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Health Problem</th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">Priority</th>
                <th scope="col" className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Arrival #</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredPatients.map(({ patient, position }) => {
                const isNext = position === 1;
                return (
                  <tr
                    key={patient.id}
                    data-testid="queue-row"
                    className={`transition-colors hover:bg-slate-50/90 ${
                      isNext ? 'bg-sky-50/40' : 'bg-white'
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                      <span
                        className={`font-mono tabular-nums text-xs font-semibold ${
                          isNext ? 'text-sky-700' : 'text-slate-500'
                        }`}
                      >
                        #{position}
                      </span>
                      {isNext && (
                        <span className="ml-2 text-xs font-medium text-sky-700">Next</span>
                      )}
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
                      #{patient.arrivalOrder}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
