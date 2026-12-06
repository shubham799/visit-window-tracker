import { useParams } from 'react-router'

export function ParticipantDetailPage() {
  const { id } = useParams()
  return <h1 className="text-2xl font-semibold">Participant {id}</h1>
}
