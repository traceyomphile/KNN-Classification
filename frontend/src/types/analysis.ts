import type { DatasetName, DatasetSummary, KNNVisualisation } from '../types'

export interface SplitInfo {
  train_ratio: number
  test_ratio: number
  training_samples: number
  test_samples: number
}

export interface KResultPoint {
  k: number
  cv_accuracy: number
  test_accuracy: number
}

export interface OptimalModel {
  k: number
  mean_cv_accuracy: number
  test_accuracy: number
}

export interface ClassificationReportRow {
  precision: number
  recall: number
  'f1-score': number
  support: number
}

export type ClassificationReport = Record<
  string,
  ClassificationReportRow | number
>

export interface RunConfig {
  train_ratio: number
  max_k: number
}

export interface AnalysisConfig extends RunConfig {
  dataset: DatasetName
}

export interface AnalysisResponse {
  dataset: Omit<DatasetSummary, 'name'> & { name: DatasetName | 'uploaded'}
  split: SplitInfo
  optimal_model: OptimalModel
  k_results: KResultPoint[]
  confusion_matrix: number[][]
  classification_report: ClassificationReport
  visualisation: KNNVisualisation
}