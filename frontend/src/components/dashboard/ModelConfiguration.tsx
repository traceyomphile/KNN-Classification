

import {
    Database,
    Play,
    Settings,
    Upload
} from 'lucide-react'

import type {
    DatasetName,
    DatasetSummary,
    RunConfig
} from '../../types'

interface Props {
    datasets: DatasetSummary[]
    uploads: File[]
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

    const selectedValue = p.file
    ? `uploaded:${p.uploads.indexOf(p.file)}`
    : `standard:${p.dataset}`

    const hasDataset = p.file !== null ||
        p.datasets.some(d => d.name === p.dataset)

    function handleDatasetChange(value: string) {
        if (value.startsWith('uploaded:')) {
        const file = p.uploads[Number(value.slice('uploaded:'.length))]
        if (file) p.onFile(file)
        } else {
        const dataset = p.datasets.find(d => `standard:${d.name}` === value)
        if (dataset) p.onDataset(dataset.name)
        }
    }

    return (
        <section
            className="dashboard-card config-card"
            id="model-configuration"
        >
            <h2>
                <Settings size={21} />
                Model configuration
            </h2>

            <form
                onSubmit={e => {
                    e.preventDefault()
                    if (valid && hasDataset && !p.loading) p.onRun()
                }}
            >

                {/* Built-in datasets */}
                <div id="datasets" className="config-section">

                    <label htmlFor="dataset">
                        <Database size={15} />
                        Selected dataset
                    </label>

                    <select
                        id="dataset"
                        value={hasDataset ? selectedValue : ''}
                        disabled={p.loading || (!p.datasets.length && !p.uploads.length)}
                        onChange={e =>
                            handleDatasetChange(e.target.value)
                        }
                    >
                        {!hasDataset && 
                            <option value="" disabled>
                                {p.fetching
                                    ? 'Loading datasets…'
                                    : 'No datasets loaded'
                                }
                            </option>
                        }

                        <optgroup label="Standard datasets">
                            {p.datasets.map(d => (
                                <option key={d.name} value={`standard:${d.name}`}>
                                    {d.display_name} ({d.samples} samples)
                                </option>
                            ))}
                        </optgroup>
                        
                        <optgroup label="Uploaded datasets">
                            {p.uploads.length === 0 && (
                                <option disabled>
                                    No uploaded datasets yet.
                                </option>
                            )}
                            {p.uploads.map((file, index) => (
                                <option key={index} value={`uploaded:${index}`}>
                                    {file.name}
                                </option>
                            ))}
                        </optgroup>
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

                <div className="config-section config-upload">

                    <label htmlFor="upload-file">
                        <Upload size={15} />
                        Upload a new dataset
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

                    <small>
                        CSV or TSV · last column is the target
                        · up to 10 MB
                    </small>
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
                        : 'Using built-in dataset'
                    }
                        · Odd K values are evaluated.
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
                        : 'Run analysis'
                    }
                </button>
            </form>
        </section>
    )
}