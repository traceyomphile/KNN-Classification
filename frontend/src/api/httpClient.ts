/**
 * Responsible for making HTTP requests, parsing responses and handling HTTP errors.
 * @traceyomphile
 */

import { API_URL } from '../config/env'

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      // ignore json parse errors, fall back to statusText
    }
    throw new Error(detail)
  }
  return res.json() as Promise<T>
}

export async function request<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, options)

    return handle<T>(response)
}