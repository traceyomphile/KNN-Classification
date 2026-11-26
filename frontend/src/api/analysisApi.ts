/**
 * Responsible for communicagting with analysis endpoints.
 * @traceyomphile
 */

import { request } from './httpClient'
import type { RunConfig, AnalysisConfig, AnalysisResponse } from '../types/analysis'

export async function runAnalysis(config: AnalysisConfig): Promise<AnalysisResponse> {
  return request<AnalysisResponse>('/api/analyse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })
}

export async function runUploadedAnalysis(file: File, config: RunConfig): Promise<AnalysisResponse> {
  const form = new FormData()

  form.append('file', file)
  form.append('train_ratio', String(config.train_ratio))
  form.append('max_k', String(config.max_k))

  return request<AnalysisResponse>('/api/analyse-upload', {
    method: 'POST',
    body: form,
  })
}

