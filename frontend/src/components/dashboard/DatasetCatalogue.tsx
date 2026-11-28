
import { useState } from 'react'
import { Check, Database, Eye, FileSpreadsheet, Upload, X } from 'lucide-react'
import type { DatasetName, DatasetSummary } from '../../types'
import type { PreviewSource } from '../../api/datasetPreviewApi'
import DatasetPreviewModal from './DatasetPreviewModal'

interface Props {
  datasets: DatasetSummary[]
  uploads: File[]
  dataset: DatasetName
  file: File | null
  loading: boolean
  fetching: boolean
  error: string | null
  onRetry: () => void
  onDataset: (name: DatasetName) => void
  onFile: (file: File) => void
  onRemove: (file: File) => void
}

export default function DatasetCatalogue(p: Props) {
    const [preview, setPreview] = useState<PreviewSource | null>(null)
    return (
        <div className="dataset-catalogue">

        <section className="dashboard-card catalogue-section">

            <h2>
                <Database size={21} />
                Standard datasets
            </h2>

            <p className="table-caption">
                Click to select a dataset.
                Double-click or use Preview to inspect it.
            </p>

            {p.error && 
                <div 
                    className="dashboard-error" 
                    role="alert"
                >
                    {p.error} 
                    <button 
                        type="button" 
                        onClick={p.onRetry}
                    >
                        Retry
                    </button>
                </div>
            }

            {!p.datasets.length && !p.error && 
                <div className="empty-state">
                    {p.fetching ? 'Loading datasets…' : 'No standard datasets available.'}
                </div>
            }

            <div className="catalogue-grid">
                {p.datasets.map(d => {
                    const name = d.name as DatasetName
                    const selected = !p.file && p.dataset === name
                    const open = () => setPreview({ kind: 'standard', dataset: name, title: d.display_name })

                    return (
                        <div 
                            className={`catalogue-upload preview-catalogue-item ${selected ? 'is-selected' : ''}`}
                            key={name}
                        >
                            <button
                                type='button'
                                disabled={p.loading}
                                aria-pressed={selected}
                                className={`catalogue-item ${selected ? 'is-selected' : ''}`}
                                onClick={() => p.onDataset(name)}
                                onDoubleClick={open}
                            >
                                <span className='catalogue-icon'>
                                    <Database size={22} />
                                </span>
                                <span className='catalogue-info'>
                                    <strong>{d.display_name}</strong>
                                    <small>{d.samples} samples • {d.features} features • {d.classes.length} classes</small>
                                </span>
                                {selected && 
                                    <Check size={19} className='selection-check' />
                                }
                            </button>
                            <button
                                type="button"
                                className='preview-control'
                                aria-label={`Preview ${d.display_name}`}
                                title="Preview dataset"
                                onClick={open}
                            >
                                <Eye size={17} />
                            </button>
                        </div>
                    )
                })}
            </div>
        </section>

        <section className="dashboard-card catalogue-section">

            <div className="catalogue-heading">

                <h2>
                    <FileSpreadsheet size={21} />
                    Uploaded datasets
                </h2>

                <label className="upload-action">
                    <Upload size={16} /> 
                    Add dataset

                    <input 
                        type="file" 
                        accept=".csv,.tsv" 
                        disabled={p.loading} 
                        onChange={e => {
                            const file = e.target.files?.[0]
                                if (file) p.onFile(file)
                                e.target.value = ''
                        }} 
                    />
                </label>

            </div>

            <p className="table-caption">
                CSV or TSV · last column is the target · files are kept until you refresh or close this page.
            </p>

            {!p.uploads.length ? 
                <div className="empty-state">
                    <Upload size={28} />
                    <strong>No uploaded datasets yet</strong>
                    
                    <p>Add a CSV or TSV file to get started.</p>
                    
                </div> : (
                    <div className="catalogue-grid">

                        {p.uploads.map((file, index) => {
                            const open = () => setPreview({ kind: 'uploaded', file, title: file.name })
                            return (
                                <div 
                                    className={`catalogue-upload ${p.file === file ? 'is-selected' : ''}`} 
                                    key={index}
                                >
                                    <button 
                                        type="button" 
                                        className="catalogue-item" 
                                        aria-pressed={p.file === file} 
                                        disabled={p.loading} 
                                        onClick={() => p.onFile(file)}
                                    >

                                        <span className="catalogue-icon">
                                            <FileSpreadsheet size={22} />
                                        </span>

                                        <span className="catalogue-info">
                                            <strong>{file.name}</strong>
                                            <small>{(file.size / 1024).toFixed(1)} KB · Local file</small>
                                        </span>

                                        {p.file === file && 
                                            <Check size={19} className="selection-check" />
                                        }
                                    </button>

                                    <button
                                        type="button"
                                        className='preview-control'
                                        aria-label={`Preview ${file.name}`}
                                        title="Preview dataset"
                                        onClick={open}
                                    >
                                        <Eye size={17} />
                                    </button>

                                    <button 
                                        type="button" 
                                        className="remove-upload" 
                                        aria-label={`Remove ${file.name}`} 
                                        disabled={p.loading} 
                                        onClick={() => p.onRemove(file)}
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                )}
            </section>
            {preview && 
                <DatasetPreviewModal
                    source={preview}
                    onClose={() => setPreview(null)}
                />
            }
        </div>
    )
}