# Visit Window Tracker

## Background

In a clinical trial, volunteers (**participants**) visit a clinic on a fixed
schedule so staff can collect data on a new medicine. The trial's rulebook,
the **protocol**, sets when each visit must happen, counted from the
participant's first day (Day 0):

| Visit   | Target day | Allowed window |
|---------|------------|----------------|
| Visit 1 | Day 0      | exact day      |
| Visit 2 | Day 14     | ±2 days        |
| Visit 3 | Day 28     | ±3 days        |

**Example:** Priya starts on 1 December. Her Visit 2 window is 13–17 December.
If she comes on 19 December, the visit is out of window. That is a
**protocol deviation**: it must be reported and weakens the trial's data.

## User

A **Clinical Research Coordinator (CRC)** at a research site, managing
40–80 participants across 2–3 studies, often using spreadsheets.

## Problem

With many participants on different schedules, it's easy to miss a closing
window. Each day the CRC needs to know:

1. Whose window is about to close?
2. Who has already missed one?
3. Who has an open adverse event (side effect) to follow up?

## What the app does

It answers one question: **"Who needs my attention today, and why?"**

- **Dashboard:** summary counts and a participant list with search, filters
  and sorting
- **Participant detail:** visit timeline with windows and statuses
- **Actions:** mark a visit completed (the app reports if it was in window),
  add a note

Visit statuses: **Upcoming**, **Due**, **Overdue**, **Completed (in window)**,
**Completed (out of window)**.

## Out of scope

Backend and login, multiple user roles, calendar view, audit trails.
The brief favors a small, well-built app over a large one.

## Assumptions

- Windows are counted in calendar days from Day 0.
- A visit on the first or last day of the window is in window.
- One coordinator uses the app at a time.
- All data is mock data.

Technical decisions are in [DECISIONS.md](./DECISIONS.md).