import { FormEvent, useState } from 'react';
import { UserPlus } from 'lucide-react';
import {
  NewPatientInput,
  PriorityLevel,
  formatPatientId,
  validatePatientInput,
} from '../lib/priorityQueue';

interface PatientRegistrationFormProps {
  nextIdNumber: number;
  onRegisterPatient: (input: NewPatientInput) => { id: string; queuePosition: number };
}

const PRIORITY_OPTIONS: Array<{
  value: PriorityLevel;
  label: string;
  helper: string;
  activeClass: string;
}> = [
  {
    value: 'Emergency',
    label: 'Emergency',
    helper: 'Rank 1 — Treated first before Urgent and Normal patients.',
    activeClass: 'border-red-600 bg-red-50 text-red-800 font-semibold',
  },
  {
    value: 'Urgent',
    label: 'Urgent',
    helper: 'Rank 2 — Treated after Emergency patients, ahead of Normal.',
    activeClass: 'border-amber-600 bg-amber-50 text-amber-900 font-semibold',
  },
  {
    value: 'Normal',
    label: 'Normal',
    helper: 'Rank 3 — Treated in FIFO order after Emergency and Urgent.',
    activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold',
  },
];

export function PatientRegistrationForm({
  nextIdNumber,
  onRegisterPatient,
}: PatientRegistrationFormProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [problem, setProblem] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('Normal');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const previewId = formatPatientId(nextIdNumber);
  const selectedPriorityMeta =
    PRIORITY_OPTIONS.find((item) => item.value === priority) ?? PRIORITY_OPTIONS[2];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validatePatientInput({
      name,
      age,
      problem,
      priority,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setConfirmation(null);
      return;
    }

    const result = onRegisterPatient({
      name: name.trim(),
      age: Number(age),
      problem: problem.trim(),
      priority,
    });

    setConfirmation(
      `Enqueued ${name.trim()} (${result.id}) at queue position #${result.queuePosition}.`
    );
    setName('');
    setAge('');
    setProblem('');
    setPriority('Normal');
    setErrors({});
  };

  return (
    <section
      aria-labelledby="register-patient-heading"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="pb-3.5 border-b border-slate-100">
        <h2 id="register-patient-heading" className="text-lg font-semibold text-slate-900">
          Patient Registration
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Enqueue a new patient into the Priority Queue
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
        {/* Patient ID & Age side by side */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="patient-id" className="block text-xs font-medium text-slate-700 mb-1">
              Patient ID (Auto)
            </label>
            <input
              id="patient-id"
              type="text"
              value={previewId}
              readOnly
              aria-readonly="true"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono font-medium text-sky-700 tabular-nums focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="patient-age" className="block text-xs font-medium text-slate-700 mb-1">
              Age
            </label>
            <input
              id="patient-age"
              name="age"
              type="number"
              min={0}
              max={120}
              placeholder="e.g., 34"
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                if (errors.age) setErrors((prev) => ({ ...prev, age: '' }));
              }}
              aria-invalid={Boolean(errors.age)}
              aria-describedby={errors.age ? 'patient-age-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 ${
                errors.age ? 'border-red-400 bg-red-50/40' : 'border-slate-300 bg-white'
              }`}
            />
            {errors.age && (
              <p id="patient-age-error" role="alert" className="mt-1 text-xs text-red-600">
                {errors.age}
              </p>
            )}
          </div>
        </div>

        {/* Full-width Patient Name */}
        <div>
          <label htmlFor="patient-name" className="block text-xs font-medium text-slate-700 mb-1">
            Patient Name
          </label>
          <input
            id="patient-name"
            name="name"
            type="text"
            placeholder="e.g., Meera Sharma"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'patient-name-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 ${
              errors.name ? 'border-red-400 bg-red-50/40' : 'border-slate-300 bg-white'
            }`}
          />
          {errors.name && (
            <p id="patient-name-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        {/* Disease / Health Problem */}
        <div>
          <label htmlFor="patient-problem" className="block text-xs font-medium text-slate-700 mb-1">
            Disease / Health Problem
          </label>
          <input
            id="patient-problem"
            name="problem"
            type="text"
            placeholder="e.g., Chest Pain, Asthma Attack, Fever"
            value={problem}
            onChange={(e) => {
              setProblem(e.target.value);
              if (errors.problem) setErrors((prev) => ({ ...prev, problem: '' }));
            }}
            aria-invalid={Boolean(errors.problem)}
            aria-describedby={errors.problem ? 'patient-problem-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 ${
              errors.problem ? 'border-red-400 bg-red-50/40' : 'border-slate-300 bg-white'
            }`}
          />
          {errors.problem && (
            <p id="patient-problem-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.problem}
            </p>
          )}
        </div>

        {/* Emergency Level */}
        <fieldset>
          <legend className="block text-xs font-medium text-slate-700 mb-1.5">
            Emergency Level
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {PRIORITY_OPTIONS.map((option) => {
              const selected = priority === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPriority(option.value)}
                  aria-pressed={selected}
                  aria-label={`Priority ${option.label}`}
                  className={`rounded-lg border px-2 py-2 text-center text-xs transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    selected
                      ? option.activeClass
                      : 'border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">{selectedPriorityMeta.helper}</p>
          {errors.priority && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.priority}
            </p>
          )}
        </fieldset>

        {confirmation && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
          >
            {confirmation}
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Patient to Queue</span>
        </button>
      </form>
    </section>
  );
}
