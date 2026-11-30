import type { AnalysisResponse } from '../types'

export interface ClassificationOption {
    k: number
    training_ids: number[]
    distances: number[]
    vote_counts: number[]
    predicted_class_index: number
}

export interface ClassificationExperiment {
    id: number
    options: ClassificationOption[]
}
export interface FeatureExploration {
    feature_names: string[]
    training_values?: { id: number; values: number[] }[]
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
    classification_experiments?: ClassificationExperiment[]
}

export type ExplorationResponse = AnalysisResponse & {
    feature_exploration?: FeatureExploration
    analysis_id?: string
}