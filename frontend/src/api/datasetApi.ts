/**
 * Responsible for dataset-related endpoints.
 * @traceyomphile
 */

import { request } from './httpClient'
import type { DatasetsResponse } from '../types/dataset'

export async function fetchDatasets(): Promise<DatasetsResponse> {
  return request<DatasetsResponse>('/api/datasets')
}