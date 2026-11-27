

import {
    Database,
    Play,
    Settings,
    Upload,
    X
} from 'lucide-react'

import type {
    DatasetName,
    DatasetSummary,
    RunConfig
} from '../../types'

interface Props {
    datasets: DatasetSummary[]
    dataset: DatasetName
    file: File | null
    config: RunConfig

    loading: boolean
    fetching: boolean
    error: string | null

    onRetry: () => void
    onDataset: (name: DatasetName) => void
    onFile: (file: File | null) => void
    onConfig: (config: RunConfig) => void
    onRun: () => void
}

export default function ModelConfiguration(p: Props) {
    const valid = 
        Number.isFinite(p.config.train_ratio) &&
        p.config.train_ratio > 0.5 &&
        p.config.train_ratio < 0.95 &&
        Number.isInteger(p.config.max_k) &&
        p.config.max_k >= 3 &&
        p.config.max_k <= 99

    return (
    <section
      className="dashboard-card config-card"
      id="analysis"
    >
      <h2>
        <Settings size={21} />
        Model configuration
      </h2>

      <form
        onSubmit={e => {
          e.preventDefault()
          if (valid) p.onRun()
        }}
      >

        {/* Built-in datasets */}

        <div id="datasets" className="config-section">

          <label htmlFor="dataset">
            <Database size={15} />
            Built-in dataset
          </label>

          <select
            id="dataset"
            value={p.dataset}
            disabled={p.loading || !p.datasets.length}
            onChange={e =>
              p.onDataset(e.target.value as DatasetName)
            }
          >
            {!p.datasets.length && (
              <option value={p.dataset}>
                {p.fetching
                  ? 'Loading datasets…'
                  : 'No datasets loaded'}
              </option>
            )}

            {p.datasets.map(d => (
              <option key={d.name} value={d.name}>
                {d.display_name} ({d.samples} samples)
              </option>
            ))}
          </select>

          {p.error && (
            <div className="dashboard-error" role="alert">
              {p.error}

              <button
                type="button"
                onClick={p.onRetry}
              >
                Retry
              </button>
            </div>
          )}

        </div>

        {/* Upload dataset */}

        <div id="upload" className="config-section">

          <label htmlFor="upload-file">
            <Upload size={15} />
            Upload your own dataset
          </label>

          <input
            id="upload-file"
            type="file"
            accept=".csv,.tsv"
            disabled={p.loading}
            onChange={e => {
              const file = e.target.files?.[0]

              if (file) p.onFile(file)

              e.target.value = ''
            }}
          />

          {p.file ? (
            <div className="selected-file">
              <span>{p.file.name}</span>

              <button
                type="button"
                aria-label="Remove uploaded file"
                disabled={p.loading}
                onClick={() => p.onFile(null)}
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <small>
              CSV or TSV · last column is the target
              · up to 10 MB
            </small>
          )}

        </div>

        {/* Model parameters */}

        <div className="config-fields">

          <div>
            <label htmlFor="train-ratio">
              Train ratio
            </label>

            <input
              id="train-ratio"
              type="number"
              step="0.01"
              min="0.51"
              max="0.94"
              required
              disabled={p.loading}
              value={
                Number.isNaN(p.config.train_ratio)
                  ? ''
                  : p.config.train_ratio
              }
              onChange={e =>
                p.onConfig({
                  ...p.config,
                  train_ratio: e.target.valueAsNumber
                })
              }
            />
          </div>

          <div>
            <label htmlFor="max-k">
              Max K
            </label>

            <input
              id="max-k"
              type="number"
              step="1"
              min="3"
              max="99"
              required
              disabled={p.loading}
              value={
                Number.isNaN(p.config.max_k)
                  ? ''
                  : p.config.max_k
              }
              onChange={e =>
                p.onConfig({
                  ...p.config,
                  max_k: e.target.valueAsNumber
                })
              }
            />
          </div>

        </div>

        <p className="config-hint">
          {p.file
            ? 'Using uploaded dataset'
            : 'Using built-in dataset'}
          {' · Odd K values are evaluated.'}
        </p>

        <button
          className="run-button"
          type="submit"
          disabled={
            p.loading ||
            !valid ||
            (!p.file &&
              !p.datasets.some(d => d.name === p.dataset))
          }
        >
          <Play size={17} fill="currentColor" />

          {p.loading
            ? 'Running analysis…'
            : 'Run analysis'}
        </button>

      </form>
    </section>
  )
}