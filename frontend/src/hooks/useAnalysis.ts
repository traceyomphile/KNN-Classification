/**
 * Manages the lifecycle of an analysis request.
 * @traceyomphile
 * 26-11-2026
 */

import { useState, useRef } from 'react'
import type { AnalysisResponse, RunConfig } from '../types'
import type { AnalysisService, AnalysisSource } from '../services/analysisService'

export function useAnalysis(service: AnalysisService) {
    const [result, setResult] = useState<AnalysisResponse | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const runId = useRef(0)

    async function execute(source: AnalysisSource, config: RunConfig) {
        const currentRun = ++runId.current 

        setResult(null)
        setError(null)
        setIsLoading(true)

        try {
            const response = await service.execute(source, config)

            if (runId.current === currentRun) {
                setResult(response)
            }
        } catch (err) {
            if (runId.current === currentRun) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Analysis failed'
                )
            }
        } finally {
            if (runId.current === currentRun) {
                setIsLoading(false)
            }
        }
    }

    function reset() {
        runId.current += 1

        setResult(null)
        setError(null)
        setIsLoading(false)
    }

    return {
        result,
        error,
        isLoading,
        execute,
        reset
    }
}