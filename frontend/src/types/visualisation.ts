
export interface ProjectionInfo {
  method: 'PCA'
  components: 2
  explained_variance_ratio: number[]
  explained_variance_total: number
  coordinate_range: [number, number]
  note: string
}

export interface VisualisationTrainingPoint {
  id: number
  x: number
  y: number
  class_index: number
  class_name: string
}

export interface VisualisationNeighbour {
  rank: number
  training_id: number
  class_index: number
  class_name: string
  distance: number
}

export interface VisualisationTestCase {
  id: number
  x: number
  y: number
  true_class_index: number
  true_class_name: string
  predicted_class_index: number
  predicted_class_name: string
  correct: boolean
  vote_counts: number[]
  neighbours: VisualisationNeighbour[]
}

export interface KNNVisualisation {
  projection: ProjectionInfo
  training_points: VisualisationTrainingPoint[]
  test_cases: VisualisationTestCase[]
  neighbour_count: number
  training_points_sampled: boolean
  test_case_selection: string
}