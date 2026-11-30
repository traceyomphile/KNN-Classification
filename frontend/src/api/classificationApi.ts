/**
 * Responsible for communicating with classification endpoints.
 * @traceyomphile
 */

import { request } from './httpClient'
import type { CustomClassification } from '../types'



export async function classifyPoint(analysisId: string, values: number[], signal?: AbortSignal): Promise<CustomClassification> {
    return request<CustomClassification>('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis_id: analysisId, values }),
        signal,
    })
}
