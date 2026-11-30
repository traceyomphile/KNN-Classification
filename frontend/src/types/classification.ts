import type { AnalysisResponse, ClassificationExperiment, FeatureExploration } from '../types'

// A user-defined sample has no ground-truth class.
export type ClassificationPoint = Pick<AnalysisResponse['visualisation']['test_cases'][number], 'id' | 'x' | 'y'> & {
  true_class_index?: number
  true_class_name?: string
}
export interface CustomClassification {
  sample: FeatureExploration['samples'][number]
  point: ClassificationPoint
  experiment: ClassificationExperiment
}