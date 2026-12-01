
import { useEffect, useRef, useState } from 'react'
import { Database, RefreshCw, X } from 'lucide-react'
import { fetchDatasetPreview } from '../../api/datasetPreviewApi'
import type { DatasetPreview, PreviewSource } from '../../api/datasetPreviewApi'
import CollapsibleSection from '../common/CollapsibleSection'

interface Props {
  source: PreviewSource
  onClose: () => void
}

export default function DatasetPreviewModal({ source, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [preview, setPreview] = useState<DatasetPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
    return () => { if (element?.open) element.close() }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    
    void fetchDatasetPreview(source, controller.signal)
      .then(data => { if (!controller.signal.aborted) setPreview(data) })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Preview failed') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => {
        setLoading(true)
        setError(null)
        setPreview(null)
        controller.abort()
    }
  }, [source, revision])

  const format = (value: number) => String(value)

  return (
    <dialog ref={dialog} className="dataset-preview-dialog" aria-labelledby="dataset-preview-title"
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="dataset-preview-content">
        <header className="preview-header">
          <div><small>{source.kind === 'standard' ? 'Standard dataset' : 'Uploaded dataset'} · Preview</small>
            <h2 id="dataset-preview-title"><Database size={22} />{preview?.display_name ?? source.title}</h2></div>
          <button className="preview-control" type="button" onClick={onClose} aria-label="Close preview"><X size={20}/></button>
        </header>
        {loading && <p role="status">Loading three random samples…</p>}
        {error && <div role="alert" className="dashboard-error">{error} <button type="button" onClick={() => setRevision(n => n + 1)}>Retry</button></div>}
        {preview && <>
          <div className="preview-stats">
            <div><small>Samples</small><strong>{preview.samples.toLocaleString()}</strong></div>
            <div><small>Features</small><strong>{preview.features}</strong></div>
            <div><small>Classes</small><strong>{preview.class_names.length}</strong></div>
          </div>
          <div className="preview-section-heading"><h3>Random samples</h3>
            <button type="button" className="preview-control" onClick={() => setRevision(n => n + 1)}><RefreshCw size={16}/> Resample</button>
          </div>
          <p className="table-caption">{preview.pixel_max !== null ? 'Original pixel intensities from the dataset.' : 'Original feature values before scaling. This dataset has no declared image layout.'}</p>
          {preview.pixel_max !== null && <div className="preview-sample-grid">
            {preview.sample_rows.map(sample => <div className="preview-sample" key={sample.id}>
              {sample.pixels && <svg className="preview-digit" role="img" aria-label={`Handwritten digit, class ${sample.class_name}`} viewBox={`0 0 ${sample.pixels[0].length} ${sample.pixels.length}`} shapeRendering="crispEdges">
                {sample.pixels.flatMap((row, y) => row.map((pixel, x) => {
                  const intensity = Math.round(255 * Math.max(0, Math.min(1, pixel / (preview.pixel_max ?? 16))))
                  return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={`rgb(${intensity},${intensity},${intensity})`}/>
                }))}
              </svg>}
              <strong>Class: {sample.class_name}</strong><small>Sample #{sample.id + 1}</small>
            </div>)}
          </div>}
          <CollapsibleSection title={preview.pixel_max !== null ? 'Pixel feature values' : 'Sample feature values'} defaultOpen={preview.pixel_max === null}>
          <div className="preview-table-scroll" tabIndex={0} aria-label="Sample feature values">
            <table className="preview-table">
              <thead><tr><th scope="col">Feature</th>{preview.sample_rows.map(s => <th key={s.id} scope="col">Sample #{s.id + 1}<small>Class: {s.class_name}</small></th>)}</tr></thead>
              <tbody>{preview.feature_names.map((name, i) => <tr key={i}><th scope="row">{name}</th>{preview.sample_rows.map(s => <td key={s.id}>{format(s.values[i])}</td>)}</tr>)}</tbody>
            </table>
          </div>
          </CollapsibleSection>
          <CollapsibleSection title="Dataset metadata" description={`${preview.class_names.length} classes · ${preview.feature_names.length} features`}>
          <h3>Class names ({preview.class_names.length})</h3>
          <div className="preview-tags">{preview.class_names.map(name => <span key={name}>{name}</span>)}</div>
          <h3>Feature names ({preview.feature_names.length})</h3>
          <div className="preview-tags">{preview.feature_names.map((name, i) => <span key={i}>{name}</span>)}</div>
          </CollapsibleSection>
        </>}
      </div>
    </dialog>
  )
}
