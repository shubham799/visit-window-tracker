# Visit Window Tracker

A small web app that helps a clinical research coordinator see which participants need attention today, and why.

Live demo: https://visit-window-tracker.vercel.app/

## Getting started

Requires Node 22 (I used 22.22; Vite needs 20.19+ or 22.12+).

```sh
npm install
npm run dev      # start the dev server
npm test         # run tests in watch mode (npm test -- --run for a single run)
npm run build    # type-check and build for production
npm run lint     # ESLint
```

## Demo tips

- **"Today" is fixed** to `DEMO_TODAY` (7 December 2026, in [src/config.ts](src/config.ts)). Visit statuses depend on the date, so a fixed date keeps the mock data showing a realistic mix of overdue, due, upcoming and completed visits whenever the demo is opened.
- **Simulated failures:** add `?fail=1` to the URL to make every request fail (load error states), or `?failSave=1` to make only saves fail (the page loads, then completing a visit or adding a note fails).
- **Data resets on refresh.** The mock API keeps changes in memory.

A 2-minute walkthrough:

1. On the dashboard, click the **Overdue visits** card (or pick "Overdue" in the Status filter). The URL updates, so the view can be shared or bookmarked.
2. Open a participant. Their timeline shows each visit's window and status.
3. Click **Mark completed** on the overdue visit. Today is already past the window, so the dialog warns that it will be recorded as a deviation. Save it, and the visit shows "Completed (out of window)".
4. Add a note.
5. Click **Back to participants**. The Overdue filter is still applied.

## The problem and the user

In a clinical trial, each participant must visit the clinic within a set window of days, counted from their first day. A visit outside its window is a protocol deviation that has to be reported. A coordinator manages 40–80 participants across a few studies, often in spreadsheets, and needs a quick answer to "who needs my attention today, and why?" This app answers that one question. More detail, including the visit schedule and assumptions, is in [PROBLEM.md](PROBLEM.md).

## Architecture

```
src/
  api/          Mock API: in-memory data, random delay, simulated failures
  components/   Shared UI: layout, status badge, empty/error/loading states
  data/         Seed data (3 studies, 40 participants)
  domain/       Pure functions and types: visit windows, statuses, filtering, dates
  features/
    participants/        Dashboard: summary cards, filter bar, table and mobile cards
    participant-detail/  Detail page: visit timeline, complete-visit dialog, notes
  hooks/        useAsync and the data hooks built on it; URL filter state
  test/         Test setup and a helper that renders the real routes
```

How data flows:

1. The **mock API** ([src/api/mockApi.ts](src/api/mockApi.ts)) returns copies of the data after a 400–900 ms delay.
2. **Data hooks** (`useParticipants`, `useParticipant`) call it through `useAsync`. `useAsync` returns `loading`, `error` or `success` and ignores responses from outdated requests.
3. **Page components** (`DashboardPage`, `ParticipantDetailPage`) own the data and actions. They pass plain props to **presentational components** (table, filter bar, timeline, dialog).
4. **Filters, search and sort** are read from and written to the URL by `useParticipantFilters`.
5. **Domain logic** (window dates, visit status, urgency, filtering, sorting) lives in pure functions in [src/domain/](src/domain/), with "today" passed in. Components only display the results.

Where state lives:

| Kind of state                                   | Where                            | Why                                      |
| ----------------------------------------------- | -------------------------------- | ---------------------------------------- |
| Server data                                     | `useAsync`-based hooks, per page | One source, no cache needed at this size |
| Search, filters, sort                           | URL query string                 | Shareable links; the back button works   |
| UI state (dialog open, form input, save status) | Local component state            | Only one component cares about it        |

## Key decisions

- **One user, one question.** Dashboard, detail page, "mark visit completed" and "add note". No auth, calendar or roles.
- **Visit rules are pure functions,** with "today" as a parameter, so they're easy to unit-test.
- **Async state is one value** (`loading | error | success`), so impossible combinations like "loading and error" can't happen.
- **Filters live in the URL,** not in a store.
- **Saves wait for the server** instead of updating optimistically. A visit is a clinical record, so the page never shows it as recorded until the save is confirmed.
- **A realistic mock API** with delay and on-demand failures, so loading and error states are real and can be demoed.

The full list, with alternatives and tradeoffs, is in [DECISIONS.md](DECISIONS.md).

## Libraries and why

| Library                                   | Why I chose it                                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| React 19 + TypeScript                     | Types catch mistakes in the visit rules and status values at compile time. React 19 also lets each page set its own `<title>`. |
| Vite                                      | Fast and minimal to set up; no server rendering needed                                                                         |
| React Router                              | URL-based filters, plus a memory router for tests                                                                              |
| Tailwind CSS                              | Quick responsive layouts with consistent spacing and colors; no separate CSS files                                             |
| Vitest, React Testing Library, user-event | Fast tests that interact with the page the way a user does                                                                     |
| ESLint, Prettier                          | Consistent, checked code                                                                                                       |

What I chose not to use:

| Not used                      | Why                                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TanStack Query                | One data source and no caching or background refetching needed. A small `useAsync` covers it.                                                          |
| Redux or another global store | The URL and local state cover everything; a store would add boilerplate                                                                                |
| UI component library          | The app needs a few simple components. The native `<dialog>` already handles focus, Escape and the backdrop.                                           |
| Date library                  | Dates are plain `YYYY-MM-DD` strings with no times or timezones. A few small, tested helpers in [src/domain/dates.ts](src/domain/dates.ts) are enough. |

## Testing

82 tests in 10 files. Run them with `npm test` (watch mode) or `npm test -- --run`.

- **Domain:** window dates at the edges of each window, all five visit statuses, urgency order, filtering, sorting, date maths across month and year boundaries, leap years and clock changes.
- **Data and API:** the seed data is valid and shows every status on `DEMO_TODAY`. The mock API saves changes, returns copies, and fails when asked to.
- **Hooks:** `useAsync` handles loading, error, retry and an older request finishing after a newer one.
- **Pages:** rendered through the real routes with the API mocked. These tests cover loading, empty and error states, search and filters updating the URL, completing a visit in and out of window, a failed save keeping the dialog open, adding a note, dialog focus, going from the dashboard to a participant and back, and focus moving on page change.

Tests use roles and labels wherever possible, and none use real timers.

Not tested: end-to-end runs in a real browser, real screen readers, and `useParticipantFilters` on its own (it's covered only through the dashboard tests).

## Accessibility

- Semantic HTML: header and main landmarks, a skip link, one h1 per page, real buttons and links, and a table with a caption.
- Every input has a visible label. "Mark completed" buttons include the visit name for screen readers.
- Everything works by keyboard, with a visible focus style. The native `<dialog>` keeps focus inside, closes on Escape, and returns focus afterwards.
- Each page sets its own `<title>`. On page change, focus moves to the main content; filter changes don't move focus.
- Live regions announce result counts and save outcomes. Errors use `role="alert"`.
- Text, form field borders and focus outlines meet WCAG AA contrast. Status is always shown in words, never by color alone.
- The loading animation respects reduced-motion settings. Buttons and fields are at least 44px tall on mobile.

Lighthouse (live site): Performance 100, Accessibility 100, Best Practices 100, SEO 82.

## Assumptions and tradeoffs

- Windows are counted in calendar days from Day 0, and the first and last days are in the window.
- One coordinator uses the app at a time, and all data is mock data that resets on refresh.
- "Today" is fixed for the demo; a real app would use the current date in the site's timezone.
- Every page visit refetches; there's no caching.
- The dashboard filters and sorts in the browser, which is fine for tens of participants.

More in [PROBLEM.md](PROBLEM.md#assumptions).

## What I'd do next

In priority order:

1. Only announce the result count after typing pauses, and make repeated "Note added." messages announce again (right now a second note in a row is silent).
2. Unit tests for `useParticipantFilters`; end-to-end tests with Playwright.
3. Real screen-reader testing (VoiceOver, NVDA) and automated axe checks in CI.
4. Smaller accessibility fixes from my review: 44px tap targets for the participant links on mobile, a clearer label than "—" when there's no open visit, and "Next visit:" before the status badge in the participant header.
5. A real backend and authentication, with an audit trail for every change to a record.
6. TanStack Query once there are more endpoints or caching needs; optimistic updates for low-risk actions like notes.
7. Role-based views (coordinator vs monitor) and a calendar view.
8. A virtualized list and server-side filtering if participant counts grow into the thousands.

## How this scales

- **Feature folders stay the unit of growth.** Each new area (scheduling, adverse events, reports) gets its own folder with its pages, components and tests. Shared code moves to `components/` or `domain/` only when a second feature needs it.
- **A shared data layer.** With more endpoints I'd replace the mock API with a typed API client and move server data to TanStack Query for caching, refetching and cache updates after saves.
- **A design system.** The shared components (status badge, empty and error states, buttons, fields) would become a small documented component set with their own tests, so new pages stay consistent and accessible.
- **Routing.** Nested routes per feature with lazy loading, and route-level loaders or error boundaries once pages get heavier.
- **State.** The URL and local state still cover most cases. I'd add a Context or small store only for things many distant components need, such as the current user, site or study.

## How I built this

I defined the problem, scope and key decisions myself first (see [PROBLEM.md](PROBLEM.md) and [DECISIONS.md](DECISIONS.md)). Then I built the app in small steps, with one commit per step. I used an AI coding assistant to help write and review code. I reviewed and tested every change before committing it. The commit history shows the process step by step.
