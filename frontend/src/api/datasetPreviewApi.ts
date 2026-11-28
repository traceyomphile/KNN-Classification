
import type { DatasetName } from '../types'
import { request } from './httpClient'

export type PreviewSource = 
    | { kind: 'standard'; dataset: DatasetName; title: string }
    | {kind: 'uploaded'; file: File; title: string }

export interface DatasetPreview {
    display_name: string
    samples: number
    features: number
    feature_names: string[]
    class_names: string[]
    sample_rows: {
        id: number
        class_name: string
        values: number[]
        pixels: number[][] | null
    }[]
    pixel_max: number | null
}

export async function fetchDatasetPreview(source: PreviewSource, signal?: AbortSignal): Promise<DatasetPreview> {
    if (source.kind === 'standard') {
        return request<DatasetPreview>(`/api/datasets/${encodeURIComponent(source.dataset)}/preview`, {
            signal, cache: 'no-store',
        })
    } else {
        const form = new FormData()
        form.append('file', source.file)
        return request<DatasetPreview>('/api/datasets/preview-upload', {
            method: 'POST',
            body: form,
            signal,
        })
    }
}