import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'

import DashboardShell from '../components/dashboard/DashboardShell'
import SummaryCards from '../components/dashboard/SummaryCards'
import ModelConfiguration from '../components/dashboard/ModelConfiguration'
import AccuracyChart from '../components/dashboard/AccuracyChart'
import ClassificationMetrics from '../components/dashboard/ClassificationMetrics'
import NeighbourPlot from '../components/dashboard/NeighbourPlot'

import { useAnalysis } from '../hooks/useAnalysis'
import { useDatasets } from '../hooks/useDatasets'
import { analysisService } from '../services/analysisService'

import type { DatasetName, RunConfig } from '../types'

export default function AnalysisPage() {

  const {
    result,
    error,
    isLoading,
    execute,
    reset
  } = useAnalysis(analysisService)

  const {
    datasets,
    isLoading: fetching,
    error: datasetError,
    loadDatasets
  } = useDatasets()

  const [dataset, setDataset] =
    useState<DatasetName>('iris')

  const [file, setFile] =
    useState<File | null>(null)

  const [config, setConfig] = useState<RunConfig>({
    train_ratio: 0.8,
    max_k: 25
  })

  useEffect(() => {
    void loadDatasets()
  }, [loadDatasets])

  const info = result?.dataset ?? (
    file
      ? undefined
      : datasets.find(d => d.name === dataset)
  )

  function run() {
    void execute(
      file
        ? { kind: 'uploaded', file }
        : { kind: 'standard', dataset },
      config
    )
  }

  return (
    <DashboardShell
      connected={datasets.length > 0 && !datasetError}
      loading={fetching}
    >

      {/* Dashboard banner */}

      <section
        className="dashboard-hero"
        id="dashboard"
      >
        <div>
          <h1>Model Analysis Dashboard</h1>

          <p>
            Train, evaluate and visualise KNN
            classification results on your dataset.
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">

          <svg viewBox="0 0 240 110">

            <g
              fill="none"
              stroke="#93a7eb"
              strokeDasharray="4 4"
            >
              <path d="M120 55 49 26M120 55 75 86M120 55 170 14M120 55 194 82" />
              <circle cx="120" cy="55" r="25" />
              <circle cx="120" cy="55" r="38" />
            </g>

            <g fill="#4b55d9">
              <circle cx="120" cy="55" r="8" />
              <circle cx="49" cy="26" r="6" />
              <circle cx="170" cy="14" r="6" />
            </g>

            <g fill="#009b87">
              <circle cx="75" cy="86" r="6" />
              <circle cx="194" cy="82" r="6" />
            </g>

          </svg>

          <b>KNN</b>

        </div>

      </section>

      {/* Statistics */}

      <SummaryCards
        dataset={info}
        result={result}
      />

      {/* Error and loading states */}

      {error && (
        <div className="dashboard-error" role="alert">
          Analysis failed: {error}
        </div>
      )}

      {isLoading && (
        <div className="run-status" role="status">
          <Activity size={18} />

          Analysis in progress. Results will appear
          when the server responds.
        </div>
      )}

      {/* Configuration and accuracy */}

      <div className="dashboard-middle">

        <ModelConfiguration
          datasets={datasets}
          dataset={dataset}
          file={file}
          config={config}
          loading={isLoading}
          fetching={fetching}
          error={datasetError}

          onRetry={() => void loadDatasets()}

          onDataset={name => {
            reset()
            setDataset(name)
            setFile(null)
          }}

          onFile={next => {
            reset()
            setFile(next)
          }}

          onConfig={next => {
            reset()
            setConfig(next)
          }}

          onRun={run}
        />

        <AccuracyChart
          result={result}
          loading={isLoading}
        />

      </div>

      {/* Results */}

      <div id="results" className="dashboard-results">

        <div className="results-heading">

          <h2>Analysis results</h2>

          {result && (
            <p>
              {result.split.training_samples} training
              {' · '}
              {result.split.test_samples} testing samples
            </p>
          )}

        </div>

        <div className="dashboard-bottom">

          <ClassificationMetrics result={result} />

          <NeighbourPlot
            key={
              result
                ? `${result.dataset.display_name}-${result.optimal_model.k}`
                : 'empty'
            }
            visualisation={result?.visualisation}
            classes={result?.dataset.classes ?? []}
          />

        </div>

      </div>

    </DashboardShell>
  )
}