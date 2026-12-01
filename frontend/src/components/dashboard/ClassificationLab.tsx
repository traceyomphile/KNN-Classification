import { useEffect, useMemo, useRef, useState } from 'react'
import { Crosshair, Shuffle, RotateCcw } from 'lucide-react'
import type { CustomClassification, ExplorationResponse, FeatureExploration } from '../../types'
import { classifyPoint } from '../../api/classificationApi'
import ClassificationExplorer from './ClassificationExplorer'
import CollapsibleSection from '../common/CollapsibleSection'
import { fmt } from '../../services/classificationService'

function CustomPointForm({result, exploration, analysisId}: {result: ExplorationResponse; exploration: FeatureExploration; analysisId: string}) {
  const names = exploration.feature_names
  const training = exploration.training_values ?? []
  const stats = useMemo(() => {
    const rows = exploration.training_values ?? []
    return exploration.feature_names.map((_,i) => {
      let min = Infinity, max = -Infinity, sum = 0
      for (const row of rows) { const v = row.values[i]; min = Math.min(min,v); max = Math.max(max,v); sum += v }
      return { min, max, mean: rows.length ? sum / rows.length : 0 }
    })
  }, [exploration])
  const initial = () => stats.map(s => String(Number(s.mean.toPrecision(8))))
  const [values, setValues] = useState(initial)
  const [inputOpen, setInputOpen] = useState(true)
  const [workspaceOpen, setWorkspaceOpen] = useState(true)
  const [fieldsOpen, setFieldsOpen] = useState(result.dataset.name !== "digits")
  const [prediction, setPrediction] = useState<CustomClassification | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [revision, setRevision] = useState(0)
  const [sampleIndex, setSampleIndex] = useState('')
  const [brush, setBrush] = useState(16)
  const [initialK, setInitialK] = useState(result.optimal_model.k)
  const drawing = useRef(false)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const digits = exploration.pixel_max === 16 && names.length === 64 && result.dataset.name === 'digits'
  const valid = values.every(v => v.trim() !== '' && Number.isFinite(Number(v)) && (!digits || (Number(v) >= 0 && Number(v) <= 16)))
  const outsideFeatures = names.filter((_, i) => training.length && values[i].trim() !== "" && Number.isFinite(Number(values[i])) && (Number(values[i]) < stats[i].min || Number(values[i]) > stats[i].max))
  const inputSummary = `${names.length} features · ${valid ? "Valid input" : "Check input"}${outsideFeatures.length ? ` · ${outsideFeatures.length} outside training range` : ""}`
  function update(next: string[]) {
    request.current?.abort(); request.current = null
    setLoading(false); setError(null); setPrediction(null); setValues(next)
  }
  function setValue(i: number, value: string) {
    request.current?.abort(); request.current = null
    setLoading(false); setError(null); setPrediction(null); setSampleIndex('')
    setValues(old => old.map((v,j) => i === j ? value : v))
  }
  function loadSample(index: string) {
    setSampleIndex(index)
    const row = exploration.samples[Number(index)]
    if (index !== '' && row) update(row.values.map(String))
  }
  async function submit() {
    if (!valid || loading) return
    const controller = new AbortController(); request.current?.abort(); request.current = controller
    setLoading(true); setError(null); setPrediction(null)
    try {
      const response = await classifyPoint(analysisId, values.map(Number), controller.signal)
      if (!controller.signal.aborted) { setPrediction(response); setRevision(r => r+1); setInputOpen(false); setWorkspaceOpen(true) }
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Classification failed')
    } finally { if (!controller.signal.aborted) setLoading(false) }
  }
   return <div className="custom-lab">
    <CollapsibleSection className="cl-input-card" title="Custom data point" description={loading ? "Classification in progress…" : error ? `Classification failed · ${error}` : inputSummary} open={inputOpen} onOpenChange={setInputOpen}>
      <p className="table-caption">{result.dataset.display_name} · {names.length} features · Optimal K = {result.optimal_model.k}. Uses the existing fitted model.</p>
      <div className="cl-toolbar"><label>Load a held-out sample<select value={sampleIndex} onChange={e => loadSample(e.target.value)}><option value="">Choose sample…</option>{exploration.samples.map((s,i) => <option key={s.id} value={i}>Sample {i+1}</option>)}</select></label>
        <button type="button" className="kl-button" onClick={() => {setSampleIndex(''); update(initial())}}><RotateCcw size={15}/> Training means</button>
        <button type="button" className="kl-button" disabled={!training.length} onClick={() => {setSampleIndex(''); update(training[Math.floor(Math.random()*training.length)].values.map(String))}}><Shuffle size={15}/> Random training sample</button>
      </div>
      <form noValidate className="cl-form" onSubmit={e => {e.preventDefault(); void submit()}}>
        {digits && <div className="cl-digit-editor"><div><h3>Draw an 8 × 8 digit</h3><p className="table-caption">Click or drag over pixels. Use the brush intensity to draw or erase.</p><div className="cl-pixel-grid" aria-label="Digit drawing grid">{values.map((v,i) => {const shade = Math.round(Math.max(0,Math.min(16,Number(v)||0))*255/16);return <button type="button" key={i} aria-label={`Pixel ${Math.floor(i/8)+1}, ${i%8+1}: ${v}`} style={{background:`rgb(${shade},${shade},${shade})`}} data-pixel={i} onPointerDown={e => {if(e.button===0){e.preventDefault();drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);setValue(i,String(brush))}}} onPointerMove={e => {if(!drawing.current)return; const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLButtonElement>("[data-pixel]"); if(cell?.dataset.pixel!==undefined && cell.closest(".cl-pixel-grid")===e.currentTarget.parentElement)setValue(Number(cell.dataset.pixel),String(brush))}} onPointerUp={() => {drawing.current=false}} onPointerCancel={() => {drawing.current=false}} onLostPointerCapture={() => {drawing.current=false}} onClick={e => {if(e.detail===0)setValue(i,String(brush))}}/>})}</div></div><div className="cl-brush"><label>Brush intensity: {brush}<input type="range" min={0} max={16} value={brush} onChange={e => setBrush(Number(e.target.value))}/></label><button type="button" className="kl-button" onClick={() => {setSampleIndex('');update(names.map(()=>'0'))}}>Clear canvas</button></div></div>}
        <CollapsibleSection className="cl-fields-details" title={`${digits ? "Edit individual pixel values" : "Feature values"} (${names.length})`} open={fieldsOpen} onOpenChange={setFieldsOpen}><div className="cl-fields">{names.map((name,i) => {
          const s = stats[i], number = Number(values[i]); const outside = training.length > 0 && values[i].trim() !== '' && Number.isFinite(number) && (number < s.min || number > s.max)
          return <label className="cl-field" key={i}><span>{name}</span><input type="number" step="any" required value={values[i]} min={digits?0:undefined} max={digits?16:undefined} onChange={e => setValue(i,e.target.value)}/><small>Training range: {fmt(s.min)} – {fmt(s.max)} · Mean: {fmt(s.mean)}</small>{outside && <small className="cl-warning">Outside observed training range.</small>}{digits && (number < 0 || number > 16) && <small className="cl-warning">Pixel intensity must be between 0 and 16.</small>}</label>
        })}</div></CollapsibleSection>
        <label className="cl-k-select">Initial K<select value={initialK} onChange={e => {setInitialK(Number(e.target.value)); setPrediction(null); request.current?.abort();request.current=null;setLoading(false);setError(null)}}>{result.k_results.map(k => <option key={k.k} value={k.k}>K = {k.k}{k.k===result.optimal_model.k ? " (optimal)" : ""}</option>)}</select></label>
        <p className="table-caption">Start with the selected K; experiment with other evaluated values in the classification workspace. A custom point has no known actual class.</p>
        {outsideFeatures.length > 0 && <p className="cl-warning" role="status">{outsideFeatures.length} of {names.length} features outside the observed training range. Classification is allowed for valid inputs; predictions may be less reliable.</p>}
        {error && <div className="dashboard-error" role="alert">{error}</div>}
        <button type="submit" className="kl-button kl-primary" disabled={!valid || loading}>{loading?'Classifying…':'Classify data point'}</button>
      </form>
    </CollapsibleSection>
    {prediction && <>
      <CollapsibleSection title="Classification workspace" description="Plots, K controls, inspection and animation" open={workspaceOpen} onOpenChange={setWorkspaceOpen}>
        <ClassificationExplorer key={revision} result={result} test={prediction.point} experiment={prediction.experiment} revealed exploration={exploration} sample={prediction.sample} initialK={initialK} active={workspaceOpen}/>
      </CollapsibleSection>
      <CollapsibleSection title="Model diagnostics" description={`${outsideFeatures.length} of ${names.length} features outside the training range`}>
        <p className="table-caption">Range checks use the original training data. Being within every range does not guarantee that a combination is familiar to the model.</p>
        {outsideFeatures.length > 0 ? <p className="cl-warning">Outside range: {outsideFeatures.join(', ')}</p> : <p>All submitted features are within their observed training ranges.</p>}
        <p className="table-caption">Nearest-neighbour distances and vote agreement for the currently selected K are available under Statistics. A custom point has no known actual class.</p>
      </CollapsibleSection>
    </>}
  </div>
}

export default function ClassificationLab({result,onDashboard}: {result: ExplorationResponse | null; onDashboard: () => void}) {
  const exploration = result?.feature_exploration
  if (!result || !exploration?.training_values?.length || !result.analysis_id) return <section className="dashboard-card kl-section"><h2><Crosshair size={21}/> Classification Lab</h2><p>Run a fresh analysis with the updated backend to create custom samples.</p><button type="button" className="kl-button" onClick={onDashboard}>Back to Dashboard</button></section>
  return <CustomPointForm key={result.analysis_id} result={result} exploration={exploration} analysisId={result.analysis_id}/>
}
