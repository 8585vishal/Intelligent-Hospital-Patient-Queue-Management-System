# Intelligent Hospital Patient Queue Management System

A responsive web application for managing hospital patient triage and waiting queues using **Priority Queue** and **First In, First Out (FIFO)** data structures. Designed to be clean, reliable, and straightforward to explain during a practical project demonstration.

---

## 1. Project Objective

In real-world hospital emergency departments, treating patients strictly in order of arrival can delay life-saving care for critical cases. This system solves that problem by combining two classic data structures:

1. **Priority Queue (Waiting Queue):** Ensures patients are treated strictly by medical urgency:
   - **Rank 1 — Emergency** (treated first)
   - **Rank 2 — Urgent** (treated second)
   - **Rank 3 — Normal** (treated last)
2. **FIFO Tie-Breaking (Arrival Order):** When two or more patients share the same urgency level, the patient who registered earlier is always treated first.

All data is persisted automatically in the browser's `localStorage`, requiring no external database, paid APIs, or authentication.

---

## 2. Features

- **Patient Registration (`enqueue`)**
  - Automatically generates sequential Patient IDs (`PAT-1001`, `PAT-1002`, ...).
  - Captures **Patient Name**, **Age (0–120)**, **Disease / Health Problem**, and **Emergency Level** (`Emergency`, `Urgent`, `Normal`).
  - Validates required inputs inline before inserting into the queue.
  - Reports the exact position where the patient was inserted.
- **Dashboard Summary Metrics**
  - **Total Registered:** Waiting + treated patients.
  - **Waiting Patients:** Total patients currently in queue (with breakdown by Emergency, Urgent, and Normal).
  - **Treated Patients:** Total completed consultations.
  - **Emergency Patients:** Immediate high-priority cases waiting for treatment.
- **Active Treatment & Queue Front Status**
  - Displays a live **Currently Treating Patient** banner whenever a patient is dequeued.
  - Previews the **Next in Priority Queue (`peek`)** so staff immediately see who will be called next.
- **Patient Waiting Queue**
  - Displays every waiting patient in strict priority + FIFO order with Queue Order (`#1`, `#2`, ...), Patient ID, Name, Age, Health Problem, color-coded Priority Label (crimson for Emergency, amber for Urgent, emerald for Normal), and Arrival Sequence (`#`).
  - Supports live search (by ID, name, or health problem) and priority filtering (`All`, `Emergency`, `Urgent`, `Normal`).
  - Includes **Clear Queue** with inline confirmation.
- **Treat Next Patient (`dequeue`) & Treatment History**
  - Automatically removes the highest-priority patient from index `0` of the waiting queue.
  - Appends the treated patient to **Treatment History** with their treatment sequence number (`#1`, `#2`, ...) and timestamp.
- **Local Persistence & Demo Reset**
  - Automatically saves state to `localStorage` under key `ihpqms_hospital_queue_v1`, surviving page refreshes.
  - Includes a **Reset Sample Data** button in the sidebar so you can restore the initial 5 sample patients cleanly for repeated live demonstrations.

---

## 3. Data Structure & Algorithm Design

The core data structure lives in `src/lib/priorityQueue.ts` inside the `PatientPriorityQueue` class.

### Priority Ranking & Comparison Function

Each priority level maps to a numeric rank:

```ts
export const PRIORITY_RANK = {
  Emergency: 1,
  Urgent: 2,
  Normal: 3,
};
```

Every patient receives a monotonically increasing `arrivalOrder` (`1, 2, 3, ...`) upon registration. Two patients `a` and `b` are compared using:

```ts
static compare(a: Patient, b: Patient): number {
  const rankDifference = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (rankDifference !== 0) {
    return rankDifference;
  }
  // Same priority -> First In First Out (smaller arrivalOrder goes first)
  return a.arrivalOrder - b.arrivalOrder;
}
```

### Core Queue Operations & Complexity

The queue maintains an array sorted in priority + FIFO order so the front of the queue (`items[0]`) is always the next patient to be treated:

| Operation | Method | Description | Time Complexity |
| :--- | :--- | :--- | :---: |
| **Insertion** | `enqueue(patient)` | Finds the first index where `compare(patient, items[i]) < 0` and inserts using `splice()`. | $O(n)$ |
| **Removal** | `dequeue()` | Removes and returns `items[0]` using `shift()`. Returns `null` if empty. | $O(n)$ |
| **Front Inspection** | `peek()` | Returns `items[0]` without modifying the queue. | $O(1)$ |
| **Clear Queue** | `clear()` | Resets the internal array to `[]`. | $O(1)$ |
| **Size / Empty Check** | `size()` / `isEmpty()` | Returns current count / checks `length === 0`. | $O(1)$ |

**Space Complexity:** $O(n)$, where $n$ is the number of waiting patients in the queue.

> **Why an ordered array?** For a hospital waiting room queue and an academic project demonstration, a sorted array implementation of a Priority Queue makes `enqueue()` and `dequeue()` easy to trace, inspect, and render directly in the UI. For massive-scale systems (tens of thousands of concurrent entries), the same interface can be backed by a binary min-heap to achieve $O(\log n)$ enqueue and dequeue.

---

## 4. Sample Data & Live Demonstration Walkthrough

When opened for the first time (or after clicking **Reset Sample Data**), the application seeds five patients in the following **registration (arrival) order**:

| Arrival # | Patient ID | Name | Age | Health Problem | Priority |
| :---: | :---: | :--- | :---: | :--- | :--- |
| `#1` | `PAT-1001` | Rahul | 45 | Fever | Normal |
| `#2` | `PAT-1002` | Priya | 30 | Accident Injury | Emergency |
| `#3` | `PAT-1003` | Amit | 55 | Chest Pain | Emergency |
| `#4` | `PAT-1004` | Sneha | 25 | Viral Infection | Normal |
| `#5` | `PAT-1005` | Karan | 40 | High Blood Pressure | Urgent |

### Resulting Priority Queue & Treatment Order

Because `enqueue()` sorts by **Priority Rank** first and **Arrival # (FIFO)** second, clicking **Treat Next Patient** five times produces this exact treatment sequence:

| Treatment # | Patient Name | Priority | Why this position? |
| :---: | :--- | :--- | :--- |
| **1** | **Priya** (`PAT-1002`) | Emergency | Emergency priority; arrived before Amit (`#2 < #3`) |
| **2** | **Amit** (`PAT-1003`) | Emergency | Emergency priority; treated second via FIFO (`#3`) |
| **3** | **Karan** (`PAT-1005`) | Urgent | Only Urgent patient; treated after all Emergency cases |
| **4** | **Rahul** (`PAT-1001`) | Normal | Normal priority; arrived before Sneha (`#1 < #4`) |
| **5** | **Sneha** (`PAT-1004`) | Normal | Normal priority; treated last via FIFO (`#4`) |

### Suggested Demo Script (2–3 Minutes)
1. **Point out the Dashboard:** Show `Total Registered: 5`, `Waiting Patients: 5`, `Treated Patients: 0`, and `Emergency Patients: 2`.
2. **Explain Priority + FIFO in the Waiting Queue:** Highlight how Rahul arrived `#1` (`PAT-1001`) yet sits at `#4` in the queue behind Emergency and Urgent patients, while staying ahead of Sneha (`#4`).
3. **Demonstrate `dequeue()`:** Click **Treat Next Patient** twice to show Priya treated first, then Amit, updating the active treatment banner, counters, and Treatment History table.
4. **Demonstrate `enqueue()`:** Register a new **Urgent** patient (e.g., *Meera, Age 35, Asthma Attack*) and show that she is inserted right after Karan (`Urgent`) and ahead of Rahul (`Normal`).
5. **Demonstrate Persistence:** Refresh the browser page to show that `localStorage` retains both the waiting queue and treatment history.
6. **Reset for Next Demo:** Click **Reset Sample Data** in the sidebar to return to the original 5-patient state.

---

## 5. Project Structure

```text
├── index.html                              # HTML entry point, title, and fonts
├── package.json                            # Dependencies and npm scripts
├── README.md                               # Project documentation
└── src/
    ├── main.tsx                            # React application bootstrap
    ├── index.css                           # Tailwind CSS theme and typography styles
    ├── App.tsx                             # Main layout, navigation views, and state wiring
    ├── lib/
    │   ├── priorityQueue.ts                # PriorityQueue class, seed data, validation, localStorage helpers
    │   └── priorityQueue.test.ts           # Automated unit tests (node:test)
    └── components/
        ├── Sidebar.tsx                     # Desktop sidebar + responsive mobile navigation drawer
        ├── DashboardStats.tsx              # 4-metric KPI summary strip
        ├── TreatmentBanner.tsx             # Active treatment notice & next-patient peek panel
        ├── PatientRegistrationForm.tsx     # Auto-ID registration form with inline validation
        ├── PatientQueueTable.tsx           # Waiting queue table, search, filters, and Clear Queue
        ├── TreatmentHistoryTable.tsx       # Chronological treated patient log
        └── PriorityBadge.tsx               # Color-coded priority indicator with semantic icons
```

---

## 6. Setup, Run, and Test Instructions

### Prerequisites
- Node.js 18+ and npm

### Install Dependencies
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### Run Unit Tests
The project includes unit tests verifying priority ordering, FIFO tie-breaking, the exact 5-patient treatment sequence, form validation, clearing the queue, and `localStorage` serialization:

```bash
npx tsx --test src/lib/priorityQueue.test.ts
```

### Type-Check and Production Build
```bash
npm run lint
npm run build
```

---

## 7. Quick Reference for Project Viva / Q&A

**Q1: How is a Priority Queue different from a regular Queue?**  
A regular Queue strictly follows FIFO (First In, First Out) regardless of importance. A Priority Queue serves elements based on priority first, and only uses FIFO to break ties between elements of equal priority.

**Q2: How do you guarantee FIFO order when two patients have the same priority?**  
Every registered patient is assigned a strictly increasing integer `arrivalOrder`. Inside `PatientPriorityQueue.compare(a, b)`, if `PRIORITY_RANK[a.priority] === PRIORITY_RANK[b.priority]`, we return `a.arrivalOrder - b.arrivalOrder`, ensuring the earlier arrival always stays in front.

**Q3: Why is `localStorage` used instead of a backend database?**  
`localStorage` stores serialized JSON directly in the browser, keeping the application lightweight, zero-cost, offline-capable, and easy to demonstrate without database setup—while still preserving queue state across page reloads.

**Q4: How does the app handle corrupted or cleared `localStorage` data?**  
`deserializeState()` wraps `JSON.parse()` in a `try/catch`, validates array shapes, and re-runs loaded items through `PatientPriorityQueue` to guarantee valid ordering. If storage is empty or invalid, it falls back cleanly to the seeded sample dataset.
