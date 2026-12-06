# Decisions Log

A running record of the technical decisions in this project: what I chose,
why, what I considered instead, and what it costs. Entries are added as the
build progresses.

---

## 1. Domain: clinical trial visit windows

**Decision:** Build a tool for Clinical Research Coordinators to track
participant visits against protocol visit windows.

**Why:** It is Tilda's domain, it has one clear user with a specific daily
problem ("who needs my attention today, and why?"), and it naturally needs
filtering, a detail view, and a state-changing action.

**Tradeoff:** The reviewers know this domain well, so I documented my
assumptions explicitly (see PROBLEM.md) rather than claiming expertise.

---

## 2. Scope: one user, one core question

**Decision:** Dashboard, participant detail, "mark visit completed", and
"add note". No auth, calendar, roles, or audit trail.

**Why:** The brief values a small, well-designed app over a large one, and
the time limit is 3–4 hours.

**Next:** Listed in the README under "What I'd build next".

---

## 3. React + TypeScript with Vite

**Decision:** Vite for tooling, TypeScript for all code.

**Why:** Vite is fast and minimal to set up. Visit-window rules are strict
and easy to get wrong; types catch mismatches (e.g. a missing status)
at compile time.

**Alternatives:** Next.js, rejected: no server rendering or backend needed,
so it would add complexity without benefit.

---

## 4. Data fetching: custom hook, no TanStack Query

**Decision:** A hand-written `useParticipants` hook using `useReducer` to
manage loading, error, and data states.

**Why:** One data source, no caching or background refetching needed.
Writing it myself keeps dependencies low and shows how these states work.

**Tradeoff:** No caching, deduplication, or retries out of the box.
I would adopt TanStack Query if the app grew to many endpoints or needed
caching.

---

## 5. State management: no global store

**Decision:**
- Server data → custom hook
- Search, filter, sort → URL search params
- UI-only state (dialog open, form input) → local component state

**Why:** Each kind of state lives where it naturally belongs. Filters in the
URL mean views are shareable and the back button works. The app is small
enough that Redux or Context-for-everything would add boilerplate without
benefit.

**Tradeoff:** If many distant components needed the same data, I would add
a Context or a store.

---

## 6. Business logic separated from UI

**Decision:** Visit-window rules live in pure functions in
`src/domain/visitWindow.ts`, with `today` passed in as a parameter.

**Why:** The rules can be unit-tested without rendering anything, tests
are deterministic, and components only display results.

---

## 7. Styling: Tailwind CSS

**Decision:** Tailwind for all styling, no component library.

**Why:** Fast to build responsive layouts, consistent spacing and colors,
no separate CSS files to keep in sync.

**Tradeoff:** Long class lists. I keep them readable by extracting small
shared components (StatusBadge, EmptyState, etc.).

---

## 8. Mock API with simulated delay and errors

**Decision:** An in-memory mock API with 400–900ms random delay. Adding
`?fail=1` to the URL makes requests fail.

**Why:** The brief needs no backend, but loading and error states must be
real and demoable, not just theoretical.

**Tradeoff:** Data resets on page refresh.

---

## 9. Testing: Vitest + React Testing Library

**Decision:** Unit tests for domain logic; behavior tests for key user
flows (filtering, empty/error states, completing a visit).

**Why:** Domain logic is where bugs would matter most; behavior tests check
what the user sees rather than implementation details.

**Tradeoff:** Not full coverage within the time limit; no end-to-end tests.

## 10. Fixed demo date and normalized seed data

**Decision:** The app uses a fixed `DEMO_TODAY`, and each study's visit
schedule is stored once and referenced by participants.

**Why:** A fixed date keeps the demo data meaningful whenever it's opened.
Storing the schedule once mirrors how protocols work (one schedule per
study) and avoids duplicated data.

**Tradeoff:** The app doesn't use the real current date. In production,
"today" would come from the system clock.

## 11. Async state as a discriminated union

**Decision:** `useAsync` stores state as one of `loading | error | success`
rather than separate `isLoading`, `error` and `data` variables.

**Why:** Impossible combinations (e.g. loading and error at the same time)
can't happen, and TypeScript forces components to handle every case,
which makes loading and error states hard to forget.

**Tradeoff:** No caching or background refresh; every page visit refetches.

## 12. Container and presentational components

**Decision:** `DashboardPage` fetches data and owns state; `SummaryCards`,
`FilterBar` and the table/cards only receive props.

**Why:** Data flow is easy to follow (one place talks to hooks), and the
display components are simple to test and reuse.

**Tradeoff:** Some prop passing. Fine at this size; I'd reconsider with
deeper component trees.