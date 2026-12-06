import { env } from '../../config/env'

export type ProblemDetails = {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  errors?: Record<string, string[]>
}

export const apiConfig = {
  baseUrl: env.apiBaseUrl,
  credentials: 'include' as RequestCredentials,
} as const

export function parseProblemDetails(body: unknown): ProblemDetails | null {
  if (!body || typeof body !== 'object') {
    return null
  }

  return body as ProblemDetails
}
