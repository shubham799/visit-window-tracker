import { Outlet, type RouteObject } from 'react-router'
import { NotFound } from './components/NotFound'
import { PageLayout } from './components/PageLayout'
import { DashboardPage } from './features/participants/DashboardPage'
import { ParticipantDetailPage } from './features/participant-detail/ParticipantDetailPage'

// Route config lives outside main.tsx so tests can mount the same routes
// in a memory router.
export const routes: RouteObject[] = [
  {
    path: '/',
    // Layout route: every page renders inside PageLayout via <Outlet />.
    element: (
      <PageLayout>
        <Outlet />
      </PageLayout>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'participants/:id', element: <ParticipantDetailPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
