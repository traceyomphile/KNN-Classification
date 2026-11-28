import type { AnalysisResponse } from '../types'

export interface FeatureExploration {
    feature_names: string[]
    class_averages: {
        class_index: number
        class_name: string
        training_samples: number
        mean_values: number[] | null
    }[]
    samples: {
        id: number
        values: number[]
        pixels: number[][] | null
    }[]
    pixel_max: number | null
}

export type ExplorationResponse = AnalysisResponse & {
    feature_exploration?: FeatureExploration
}