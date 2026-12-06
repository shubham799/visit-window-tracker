import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { NotFound } from './components/NotFound'
import { DashboardPage } from './features/participants/DashboardPage'
import { ParticipantDetailPage } from './features/participant-detail/ParticipantDetailPage'

// Route config lives outside main.tsx so tests can mount the same routes
// in a memory router.
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'participants/:id', element: <ParticipantDetailPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
