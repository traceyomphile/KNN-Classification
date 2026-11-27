/**
 * Responsible for managing the dataset retrieval lifecycle
 * @traceyomphile
 */

import { useState, useCallback } from 'react'
import { fetchDatasets } from '../api/datasetApi'
import type { DatasetSummary } from '../types'

export function useDatasets() {
    const [datasets, setDatasets] = useState<DatasetSummary[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const loadDatasets = useCallback(async () => {
        setIsLoading(true)
        setError(null)

        try {
            const response = await fetchDatasets()
            setDatasets(response.datasets)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to fetch datasets'
            )
        } finally {
            setIsLoading(false)
        }
    }, [])

    return {
        datasets,
        isLoading,
        error,
        loadDatasets
    }
}