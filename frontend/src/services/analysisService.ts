/** 
 * Responsible for deciding how an analysis should be executed.
 * @traceyomphile
 * 26-11-2026
 */

import { runAnalysis, runUploadedAnalysis } from '../api/analysisApi'
import type { DatasetName, RunConfig, AnalysisResponse } from '../types'

export type AnalysisSource = 
    | { kind: 'standard'; dataset: DatasetName }
    | { kind: 'uploaded'; file: File}

export interface AnalysisService {
    execute(
        source: AnalysisSource,
        config:  RunConfig
    ): Promise<AnalysisResponse>
}

export const analysisService: AnalysisService = {
    execute(source, config) {
        if (source.kind === 'uploaded') {
            return runUploadedAnalysis(source.file, config)
        }

        return runAnalysis({
            dataset: source.dataset,
            ...config
        })
    }
}
