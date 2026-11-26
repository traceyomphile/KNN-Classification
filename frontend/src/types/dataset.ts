
export type DatasetName = 'iris' | 'digits' | 'wine' | 'breast_cancer'

export interface ClassDistributionItem {
  class_index: number
  class_name: string
  samples: number
}

export interface DatasetSummary {
  name: DatasetName
  display_name: string
  samples: number
  features: number
  classes: string[]
  class_distribution: ClassDistributionItem[]
}

export interface DatasetsResponse {
  datasets: DatasetSummary[]
}