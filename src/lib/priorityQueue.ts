/**
 * Priority Queue Data Structure & Hospital Queue Logic
 *
 * This module implements a beginner-friendly Priority Queue with FIFO
 * tie-breaking for the Intelligent Hospital Patient Queue Management System.
 *
 * Priority Ranking:
 *   1 = Emergency (treated first)
 *   2 = Urgent    (treated second)
 *   3 = Normal    (treated last)
 *
 * Tie-breaking rule:
 *   If two patients share the same priority level, the patient with the
 *   smaller `arrivalOrder` (registered earlier) stays ahead (First In, First Out).
 */

export type PriorityLevel = 'Emergency' | 'Urgent' | 'Normal';

export const PRIORITY_RANK: Record<PriorityLevel, number> = {
  Emergency: 1,
  Urgent: 2,
  Normal: 3,
};

export interface Patient {
  id: string;
  name: string;
  age: number;
  problem: string;
  priority: PriorityLevel;
  /** Monotonically increasing sequence number guaranteeing strict FIFO within equal priority */
  arrivalOrder: number;
  registeredAt: string;
}

export interface TreatedPatient extends Patient {
  treatedAt: string;
  treatmentOrder: number;
}

export interface OperationNotice {
  type: 'enqueue' | 'dequeue' | 'clear' | 'reset';
  title: string;
  detail: string;
  patient?: Patient;
  timestamp: string;
}

export interface HospitalQueueState {
  waitingQueue: Patient[];
  treatmentHistory: TreatedPatient[];
  currentlyTreating: TreatedPatient | null;
  nextIdNumber: number;
  nextArrivalOrder: number;
  lastNotice: OperationNotice | null;
}

export interface NewPatientInput {
  name: string;
  age: number;
  problem: string;
  priority: PriorityLevel;
}

export interface DashboardMetrics {
  totalRegistered: number;
  waitingCount: number;
  treatedCount: number;
  emergencyWaitingCount: number;
  urgentWaitingCount: number;
  normalWaitingCount: number;
}

/**
 * Custom Priority Queue class using a sorted JavaScript array.
 *
 * - enqueue(patient): Inserts a patient into the correct position based on
 *   priority rank and FIFO arrival order. Time complexity: O(n).
 * - dequeue(): Removes and returns the highest-priority patient from index 0.
 *   Time complexity: O(n) due to array shift (simple and clear for learning).
 * - peek(): Returns the next patient to be treated without removing them. O(1).
 */
export class PatientPriorityQueue {
  private items: Patient[];

  constructor(initialPatients: Patient[] = []) {
    this.items = [];
    for (const patient of initialPatients) {
      this.enqueue(patient);
    }
  }

  /**
   * Compare two patients: returns negative if `a` should be treated before `b`.
   */
  static compare(a: Patient, b: Patient): number {
    const rankDifference = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (rankDifference !== 0) {
      return rankDifference;
    }
    // Same priority -> First In First Out (smaller arrivalOrder goes first)
    return a.arrivalOrder - b.arrivalOrder;
  }

  /**
   * ENQUEUE (Insertion):
   * Places the patient at the right index so the queue always remains
   * ordered by Priority (Emergency -> Urgent -> Normal) and FIFO.
   */
  enqueue(patient: Patient): number {
    let insertIndex = this.items.length;

    for (let i = 0; i < this.items.length; i++) {
      if (PatientPriorityQueue.compare(patient, this.items[i]) < 0) {
        insertIndex = i;
        break;
      }
    }

    this.items.splice(insertIndex, 0, patient);
    return insertIndex;
  }

  /**
   * DEQUEUE (Removal):
   * Removes and returns the front (highest-priority) patient.
   */
  dequeue(): Patient | null {
    if (this.isEmpty()) {
      return null;
    }
    return this.items.shift() ?? null;
  }

  /**
   * PEEK:
   * Views the next patient to be treated without removing them.
   */
  peek(): Patient | null {
    return this.items.length > 0 ? this.items[0] : null;
  }

  /**
   * Returns a shallow copy of the waiting queue in priority order.
   */
  getItems(): Patient[] {
    return [...this.items];
  }

  /**
   * Clears all waiting patients from the queue.
   */
  clear(): void {
    this.items = [];
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

export const STORAGE_KEY = 'ihpqms_hospital_queue_v1';

/**
 * Sample patients automatically seeded when the app is opened for the first time.
 * Registration order: Rahul, Priya, Amit, Sneha, Karan.
 * Resulting Priority Queue order: Priya, Amit, Karan, Rahul, Sneha.
 */
export const SAMPLE_PATIENTS_INPUT: NewPatientInput[] = [
  { name: 'Rahul', age: 45, problem: 'Fever', priority: 'Normal' },
  { name: 'Priya', age: 30, problem: 'Accident Injury', priority: 'Emergency' },
  { name: 'Amit', age: 55, problem: 'Chest Pain', priority: 'Emergency' },
  { name: 'Sneha', age: 25, problem: 'Viral Infection', priority: 'Normal' },
  { name: 'Karan', age: 40, problem: 'High Blood Pressure', priority: 'Urgent' },
];

export function formatPatientId(idNumber: number): string {
  return `PAT-${idNumber}`;
}

export function formatTimeLabel(date: Date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Creates the initial seeded state with the 5 sample patients enqueued
 * into the Priority Queue.
 */
export function createSeededState(now: Date = new Date()): HospitalQueueState {
  const queue = new PatientPriorityQueue();
  let nextIdNumber = 1001;
  let nextArrivalOrder = 1;

  SAMPLE_PATIENTS_INPUT.forEach((sample, index) => {
    const sampleTime = new Date(now.getTime() - (SAMPLE_PATIENTS_INPUT.length - index) * 60_000);
    const patient: Patient = {
      id: formatPatientId(nextIdNumber),
      name: sample.name,
      age: sample.age,
      problem: sample.problem,
      priority: sample.priority,
      arrivalOrder: nextArrivalOrder,
      registeredAt: formatTimeLabel(sampleTime),
    };
    queue.enqueue(patient);
    nextIdNumber += 1;
    nextArrivalOrder += 1;
  });

  return {
    waitingQueue: queue.getItems(),
    treatmentHistory: [],
    currentlyTreating: null,
    nextIdNumber,
    nextArrivalOrder,
    lastNotice: null,
  };
}

/**
 * Validates new patient form fields. Returns field-specific error messages.
 */
export function validatePatientInput(input: {
  name: string;
  age: string | number;
  problem: string;
  priority: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.name.trim()) {
    errors.name = 'Patient name is required.';
  } else if (input.name.trim().length < 2) {
    errors.name = 'Please enter at least 2 characters for the name.';
  }

  const parsedAge = typeof input.age === 'number' ? input.age : Number(input.age);
  if (input.age === '' || Number.isNaN(parsedAge)) {
    errors.age = 'Please enter a valid age.';
  } else if (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 120) {
    errors.age = 'Age must be a whole number between 0 and 120.';
  }

  if (!input.problem.trim()) {
    errors.problem = 'Disease or health problem is required.';
  } else if (input.problem.trim().length < 2) {
    errors.problem = 'Please describe the health problem clearly.';
  }

  if (
    input.priority !== 'Emergency' &&
    input.priority !== 'Urgent' &&
    input.priority !== 'Normal'
  ) {
    errors.priority = 'Select Emergency, Urgent, or Normal priority.';
  }

  return errors;
}

/**
 * Enqueues a newly registered patient into the Priority Queue.
 */
export function registerPatient(
  state: HospitalQueueState,
  input: NewPatientInput,
  now: Date = new Date()
): { nextState: HospitalQueueState; insertedPatient: Patient; queuePosition: number } {
  const queue = new PatientPriorityQueue(state.waitingQueue);
  const timestamp = formatTimeLabel(now);

  const newPatient: Patient = {
    id: formatPatientId(state.nextIdNumber),
    name: input.name.trim(),
    age: input.age,
    problem: input.problem.trim(),
    priority: input.priority,
    arrivalOrder: state.nextArrivalOrder,
    registeredAt: timestamp,
  };

  const insertIndex = queue.enqueue(newPatient);
  const queuePosition = insertIndex + 1;

  const nextState: HospitalQueueState = {
    ...state,
    waitingQueue: queue.getItems(),
    nextIdNumber: state.nextIdNumber + 1,
    nextArrivalOrder: state.nextArrivalOrder + 1,
    lastNotice: {
      type: 'enqueue',
      title: `Registered ${newPatient.name} (${newPatient.id})`,
      detail: `Enqueued at position #${queuePosition} with ${newPatient.priority} priority.`,
      patient: newPatient,
      timestamp,
    },
  };

  return { nextState, insertedPatient: newPatient, queuePosition };
}

/**
 * Dequeues the highest-priority patient, moves them to treatment history,
 * and marks them as currently being treated.
 */
export function treatNextPatient(
  state: HospitalQueueState,
  now: Date = new Date()
): { nextState: HospitalQueueState; treatedPatient: TreatedPatient | null } {
  const queue = new PatientPriorityQueue(state.waitingQueue);
  const dequeued = queue.dequeue();

  if (!dequeued) {
    return { nextState: state, treatedPatient: null };
  }

  const timestamp = formatTimeLabel(now);
  const treatedPatient: TreatedPatient = {
    ...dequeued,
    treatedAt: timestamp,
    treatmentOrder: state.treatmentHistory.length + 1,
  };

  const nextState: HospitalQueueState = {
    ...state,
    waitingQueue: queue.getItems(),
    treatmentHistory: [...state.treatmentHistory, treatedPatient],
    currentlyTreating: treatedPatient,
    lastNotice: {
      type: 'dequeue',
      title: `Now Treating: ${treatedPatient.name} (${treatedPatient.id})`,
      detail: `${treatedPatient.problem} — ${treatedPatient.priority} priority (Dequeued #${treatedPatient.treatmentOrder})`,
      patient: treatedPatient,
      timestamp,
    },
  };

  return { nextState, treatedPatient };
}

/**
 * Removes all waiting patients from the queue while retaining treatment history.
 */
export function clearWaitingQueue(
  state: HospitalQueueState,
  now: Date = new Date()
): HospitalQueueState {
  const queue = new PatientPriorityQueue(state.waitingQueue);
  const clearedCount = queue.size();
  queue.clear();

  return {
    ...state,
    waitingQueue: queue.getItems(),
    lastNotice: {
      type: 'clear',
      title: 'Waiting Queue Cleared',
      detail:
        clearedCount > 0
          ? `Removed ${clearedCount} waiting ${clearedCount === 1 ? 'patient' : 'patients'} from the queue.`
          : 'The waiting queue was already empty.',
      timestamp: formatTimeLabel(now),
    },
  };
}

/**
 * Clears treatment history records.
 */
export function clearTreatmentHistory(state: HospitalQueueState): HospitalQueueState {
  return {
    ...state,
    treatmentHistory: [],
    currentlyTreating: null,
  };
}

/**
 * Computes summary counts for the Dashboard KPI strip.
 */
export function computeDashboardMetrics(state: HospitalQueueState): DashboardMetrics {
  const waitingCount = state.waitingQueue.length;
  const treatedCount = state.treatmentHistory.length;
  const emergencyWaitingCount = state.waitingQueue.filter(
    (patient) => patient.priority === 'Emergency'
  ).length;
  const urgentWaitingCount = state.waitingQueue.filter(
    (patient) => patient.priority === 'Urgent'
  ).length;
  const normalWaitingCount = state.waitingQueue.filter(
    (patient) => patient.priority === 'Normal'
  ).length;

  return {
    totalRegistered: waitingCount + treatedCount,
    waitingCount,
    treatedCount,
    emergencyWaitingCount,
    urgentWaitingCount,
    normalWaitingCount,
  };
}

/**
 * Safely parses persisted JSON state from localStorage.
 * Re-normalizes the waiting queue through PatientPriorityQueue to guarantee ordering.
 */
export function deserializeState(raw: string | null): HospitalQueueState | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<HospitalQueueState>;
    if (!parsed || !Array.isArray(parsed.waitingQueue) || !Array.isArray(parsed.treatmentHistory)) {
      return null;
    }

    const normalizedQueue = new PatientPriorityQueue(parsed.waitingQueue);

    return {
      waitingQueue: normalizedQueue.getItems(),
      treatmentHistory: parsed.treatmentHistory,
      currentlyTreating: parsed.currentlyTreating ?? null,
      nextIdNumber:
        typeof parsed.nextIdNumber === 'number' && parsed.nextIdNumber >= 1001
          ? parsed.nextIdNumber
          : 1001 + parsed.waitingQueue.length + parsed.treatmentHistory.length,
      nextArrivalOrder:
        typeof parsed.nextArrivalOrder === 'number' && parsed.nextArrivalOrder >= 1
          ? parsed.nextArrivalOrder
          : 1 + parsed.waitingQueue.length + parsed.treatmentHistory.length,
      lastNotice: parsed.lastNotice ?? null,
    };
  } catch {
    return null;
  }
}

export function loadStateFromStorage(): HospitalQueueState {
  if (typeof window === 'undefined') {
    return createSeededState();
  }
  const saved = deserializeState(window.localStorage.getItem(STORAGE_KEY));
  if (saved) {
    return saved;
  }
  const seeded = createSeededState();
  saveStateToStorage(seeded);
  return seeded;
}

export function saveStateToStorage(state: HospitalQueueState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}
