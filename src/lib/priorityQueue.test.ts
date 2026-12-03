import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PatientPriorityQueue,
  clearWaitingQueue,
  computeDashboardMetrics,
  createSeededState,
  deserializeState,
  registerPatient,
  treatNextPatient,
  validatePatientInput,
} from './priorityQueue';

test('seeded sample patients appear in exact priority + FIFO order', () => {
  const state = createSeededState(new Date('2026-12-02T10:00:00Z'));

  assert.equal(state.waitingQueue.length, 5);
  assert.deepEqual(
    state.waitingQueue.map((p) => `${p.name} (${p.priority})`),
    [
      'Priya (Emergency)',
      'Amit (Emergency)',
      'Karan (Urgent)',
      'Rahul (Normal)',
      'Sneha (Normal)',
    ]
  );

  const metrics = computeDashboardMetrics(state);
  assert.equal(metrics.totalRegistered, 5);
  assert.equal(metrics.waitingCount, 5);
  assert.equal(metrics.treatedCount, 0);
  assert.equal(metrics.emergencyWaitingCount, 2);
});

test('treating all 5 seeded patients produces the exact required demonstration order', () => {
  let state = createSeededState(new Date('2026-12-02T10:00:00Z'));
  const treatedNames: string[] = [];

  for (let i = 0; i < 5; i++) {
    const result = treatNextPatient(state, new Date('2026-12-02T10:05:00Z'));
    assert.ok(result.treatedPatient, `Expected patient #${i + 1} to be dequeued`);
    treatedNames.push(`${result.treatedPatient.name} - ${result.treatedPatient.priority}`);
    state = result.nextState;
  }

  assert.deepEqual(treatedNames, [
    'Priya - Emergency',
    'Amit - Emergency',
    'Karan - Urgent',
    'Rahul - Normal',
    'Sneha - Normal',
  ]);

  assert.equal(state.waitingQueue.length, 0);
  assert.equal(state.treatmentHistory.length, 5);
  assert.equal(state.currentlyTreating?.name, 'Sneha');

  // Calling treatNextPatient on an empty queue safely returns null
  const emptyResult = treatNextPatient(state);
  assert.equal(emptyResult.treatedPatient, null);
});

test('registerPatient maintains FIFO among equal priorities and auto-generates sequential IDs', () => {
  const initial = createSeededState(new Date('2026-12-02T10:00:00Z'));

  // Insert an Urgent patient -> should appear AFTER Karan (Urgent) and BEFORE Rahul (Normal)
  const urgentInsert = registerPatient(initial, {
    name: 'Meera',
    age: 34,
    problem: 'Asthma Attack',
    priority: 'Urgent',
  });

  assert.equal(urgentInsert.insertedPatient.id, 'PAT-1006');
  assert.equal(urgentInsert.queuePosition, 4);
  assert.deepEqual(
    urgentInsert.nextState.waitingQueue.map((p) => p.name),
    ['Priya', 'Amit', 'Karan', 'Meera', 'Rahul', 'Sneha']
  );

  // Insert an Emergency patient -> should appear AFTER Amit (Emergency) and BEFORE Karan (Urgent)
  const emergencyInsert = registerPatient(urgentInsert.nextState, {
    name: 'Rohan',
    age: 62,
    problem: 'Severe Trauma',
    priority: 'Emergency',
  });

  assert.equal(emergencyInsert.insertedPatient.id, 'PAT-1007');
  assert.equal(emergencyInsert.queuePosition, 3);
  assert.deepEqual(
    emergencyInsert.nextState.waitingQueue.map((p) => p.name),
    ['Priya', 'Amit', 'Rohan', 'Karan', 'Meera', 'Rahul', 'Sneha']
  );
});

test('clearWaitingQueue empties waiting patients while preserving treatment history', () => {
  let state = createSeededState();
  state = treatNextPatient(state).nextState; // Priya treated
  assert.equal(state.treatmentHistory.length, 1);

  const cleared = clearWaitingQueue(state);
  assert.equal(cleared.waitingQueue.length, 0);
  assert.equal(cleared.treatmentHistory.length, 1);
  assert.equal(cleared.treatmentHistory[0].name, 'Priya');

  const metrics = computeDashboardMetrics(cleared);
  assert.equal(metrics.waitingCount, 0);
  assert.equal(metrics.treatedCount, 1);
  assert.equal(metrics.emergencyWaitingCount, 0);
  assert.equal(metrics.totalRegistered, 1);
});

test('validatePatientInput catches missing or invalid fields without silent fallbacks', () => {
  const emptyErrors = validatePatientInput({
    name: ' ',
    age: '',
    problem: '',
    priority: 'Normal',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.age);
  assert.ok(emptyErrors.problem);

  const invalidAgeErrors = validatePatientInput({
    name: 'Vikram',
    age: '150',
    problem: 'Fracture',
    priority: 'Urgent',
  });
  assert.ok(invalidAgeErrors.age);

  const validErrors = validatePatientInput({
    name: 'Vikram',
    age: '38',
    problem: 'Fracture',
    priority: 'Urgent',
  });
  assert.deepEqual(validErrors, {});
});

test('deserializeState restores persisted state and handles corrupted JSON safely', () => {
  const state = createSeededState();
  const afterTreat = treatNextPatient(state).nextState;

  const serialized = JSON.stringify(afterTreat);
  const restored = deserializeState(serialized);

  assert.ok(restored);
  assert.equal(restored.waitingQueue.length, 4);
  assert.equal(restored.treatmentHistory.length, 1);
  assert.equal(restored.currentlyTreating?.name, 'Priya');

  assert.equal(deserializeState('{invalid json'), null);
  assert.equal(deserializeState(null), null);
});

test('PatientPriorityQueue direct enqueue, peek, dequeue, and clear work accurately', () => {
  const pq = new PatientPriorityQueue();
  assert.equal(pq.isEmpty(), true);
  assert.equal(pq.peek(), null);
  assert.equal(pq.dequeue(), null);

  pq.enqueue({
    id: 'PAT-1',
    name: 'Normal First',
    age: 20,
    problem: 'Checkup',
    priority: 'Normal',
    arrivalOrder: 1,
    registeredAt: '10:00:00',
  });
  pq.enqueue({
    id: 'PAT-2',
    name: 'Emergency Second',
    age: 50,
    problem: 'Stroke',
    priority: 'Emergency',
    arrivalOrder: 2,
    registeredAt: '10:01:00',
  });

  assert.equal(pq.size(), 2);
  assert.equal(pq.peek()?.id, 'PAT-2');
  assert.equal(pq.dequeue()?.id, 'PAT-2');
  assert.equal(pq.peek()?.id, 'PAT-1');

  pq.clear();
  assert.equal(pq.isEmpty(), true);
});
