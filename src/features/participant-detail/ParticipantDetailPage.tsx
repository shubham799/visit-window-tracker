import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { addNote, completeVisit } from '../../api/mockApi'
import { isNotFoundError } from '../../api/errors'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Skeleton } from '../../components/Skeleton'
import { DEMO_TODAY } from '../../config'
import type { IsoDate, VisitDefinition } from '../../domain/types'
import { getNextOpenVisit, getVisitStatus, getVisitWindow } from '../../domain/visitWindow'
import { useParticipant } from '../../hooks/useParticipant'
import { getDashboardHref } from '../../navigation'
import { AdverseEventsList } from './AdverseEventsList'
import { CompleteVisitDialog } from './CompleteVisitDialog'
import { NotesSection } from './NotesSection'
import { ParticipantHeader } from './ParticipantHeader'
import { visitItemId } from './visitItemId'
import { VisitTimeline, type TimelineVisit } from './VisitTimeline'

type SaveState = { saving: boolean; error: string | null }
const IDLE: SaveState = { saving: false, error: null }

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function ParticipantDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const backHref = getDashboardHref(location.state)
  const { state, retry, setData } = useParticipant(id)

  // Which visit the dialog is for, and the button that opened it.
  const [dialog, setDialog] = useState<{ visit: VisitDefinition; opener: HTMLElement } | null>(null)
  const [visitSave, setVisitSave] = useState<SaveState>(IDLE)
  const [noteSave, setNoteSave] = useState<SaveState>(IDLE)
  // Screen-reader announcement of the latest save outcome.
  const [announcement, setAnnouncement] = useState('')

  const data = state.status === 'success' ? state.data : null

  const timeline = useMemo<TimelineVisit[]>(() => {
    if (!data) return []
    const { participant, study } = data
    return [...study.visits]
      .sort((a, b) => a.targetDay - b.targetDay)
      .map((visit) => {
        const completed = participant.completedVisits.find((c) => c.visitId === visit.id)
        return {
          visit,
          window: getVisitWindow(participant.day0Date, visit),
          status: getVisitStatus(participant.day0Date, visit, completed, DEMO_TODAY),
          completed,
        }
      })
  }, [data])

  // Saving waits for the server's answer instead of updating optimistically:
  // this is a clinical record, so the page should never show a visit as
  // recorded (in or out of window) until the server has confirmed it.
  async function handleSaveVisit(date: IsoDate) {
    if (!data || !dialog) return
    const { visit } = dialog
    setVisitSave({ saving: true, error: null })
    try {
      const participant = await completeVisit(data.participant.id, visit.id, date)
      setData({ ...data, participant })
      const completed = participant.completedVisits.find((c) => c.visitId === visit.id)
      const status = getVisitStatus(participant.day0Date, visit, completed, DEMO_TODAY)
      setAnnouncement(
        status === 'completed_in_window'
          ? `${visit.name} recorded in window.`
          : `${visit.name} recorded out of window, as a deviation.`,
      )
      setVisitSave(IDLE)
      setDialog(null)
    } catch (error) {
      // The dialog's role="alert" announces this; no page announcement too.
      setVisitSave({ saving: false, error: `Couldn't save the visit: ${errorText(error)}` })
    }
  }

  async function handleAddNote(text: string): Promise<boolean> {
    if (!data) return false
    setNoteSave({ saving: true, error: null })
    try {
      const participant = await addNote(data.participant.id, text)
      setData({ ...data, participant })
      setNoteSave(IDLE)
      setAnnouncement('Note added.')
      return true
    } catch (error) {
      // The form's role="alert" announces this; no page announcement too.
      setNoteSave({ saving: false, error: `Couldn't save the note: ${errorText(error)}` })
      return false
    }
  }

  function closeDialog() {
    setDialog(null)
    setVisitSave(IDLE)
  }

  // React 19 moves <title> into <head>.
  const title = <title>{`${id} – Visit Window Tracker`}</title>
  // Until the name loads, the page's h1 is the ID.
  const idHeading = <h1 className="text-2xl font-semibold wrap-break-word">Participant {id}</h1>

  if (state.status === 'loading') {
    return (
      <>
        {title}
        <h1 className="sr-only">Participant {id}</h1>
        <LoadingState />
      </>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-6">
        {title}
        {idHeading}
        {isNotFoundError(state.error) ? (
          <EmptyState
            title="Participant not found"
            description={`There is no participant with the ID "${id}".`}
          >
            <Link
              to={backHref}
              className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-blue-700 underline md:min-h-0 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Back to participants
            </Link>
          </EmptyState>
        ) : (
          <ErrorState message={state.error.message} onRetry={retry} />
        )}
      </div>
    )
  }

  const { participant, study } = state.data
  const next = getNextOpenVisit(participant, study.visits, DEMO_TODAY)

  return (
    <div className="space-y-6">
      {title}
      <ParticipantHeader
        participant={participant}
        study={study}
        status={next ? next.status : 'complete'}
        backHref={backHref}
      />

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="visits-heading">
          <h2 id="visits-heading" className="mb-3 text-lg font-semibold">
            Visits
          </h2>
          <VisitTimeline
            visits={timeline}
            onMarkCompleted={(visit, opener) => setDialog({ visit, opener })}
          />
        </section>

        <div className="space-y-8">
          <section aria-labelledby="ae-heading">
            <h2 id="ae-heading" className="mb-3 text-lg font-semibold">
              Adverse events
            </h2>
            <AdverseEventsList events={participant.adverseEvents} />
          </section>
          <section aria-labelledby="notes-heading">
            <h2 id="notes-heading" className="mb-3 text-lg font-semibold">
              Notes
            </h2>
            <NotesSection
              notes={participant.notes}
              saving={noteSave.saving}
              error={noteSave.error}
              onAddNote={handleAddNote}
            />
          </section>
        </div>
      </div>

      {dialog && (
        <CompleteVisitDialog
          visit={dialog.visit}
          window={getVisitWindow(participant.day0Date, dialog.visit)}
          day0Date={participant.day0Date}
          today={DEMO_TODAY}
          saving={visitSave.saving}
          error={visitSave.error}
          onSave={handleSaveVisit}
          onClose={closeDialog}
          restoreFocus={() => {
            // After a successful save the button is gone (the visit is no
            // longer due), so focus that visit's entry in the timeline instead.
            const { opener, visit } = dialog
            if (opener.isConnected) opener.focus()
            else document.getElementById(visitItemId(visit.id))?.focus()
          }}
        />
      )}
    </div>
  )
}

function LoadingState() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading participant…
      </p>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-4 h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-80" />
      <div className="mt-8 space-y-3 lg:w-3/5">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    </div>
  )
}
