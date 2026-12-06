// When you open a participant from the dashboard, the link carries the
// dashboard's query string (filters, search, sort) in router state, so
// "Back to participants" returns to the same filtered view. Opening a
// participant URL directly has no state and just goes back to "/".
export type DashboardLinkState = { dashboardSearch: string }

export function getDashboardHref(state: unknown): string {
  const search = (state as Partial<DashboardLinkState> | null)?.dashboardSearch
  return typeof search === 'string' && search.startsWith('?') ? `/${search}` : '/'
}
