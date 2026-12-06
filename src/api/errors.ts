// A "not found" error is a plain Error with a distinctive name, so the UI
// can show "Participant not found" instead of a generic retry screen.
// (Kept in its own module so tests can mock the API without losing this.)
const NOT_FOUND = 'NotFoundError'

export function createNotFoundError(message: string): Error {
  const error = new Error(message)
  error.name = NOT_FOUND
  return error
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof Error && error.name === NOT_FOUND
}
