import { ArrowRight, Brain, CheckCircle, Info, Layers } from 'lucide-react'
import type { ExplorationResponse, FeatureExploration } from '../../types'

interface Props {
  result: ExplorationResponse | null
  onResults: () => void
  onLab: () => void
  sampleIndex: number
  guess: number | null
  revealed: boolean
  onSample: (index: number) => void
  onGuess: (guess: number) => void
  onReveal: () => void
}

function formatValue(value: number | undefined, average = false) {
  if (value === undefined || !Number.isFinite(value)) return '—'
  if (!average) return String(value)
  return Number(value.toPrecision(6)).toString()
}

export default function FeatureExplorer(props: Props) {
  const { result, onResults } = props
  if (!result) return <section className="dashboard-card feature-explorer"><h2><Layers size={21} /> Explore feature values</h2><p className="empty-state">Run an analysis to explore a held-out test sample.</p></section>
  const exploration = result.feature_exploration
  if (!exploration?.samples.length) return <section className="dashboard-card feature-explorer"><h2><Layers size={21} /> Explore feature values</h2><p role="status">No feature exploration data was returned. Update the backend and run the analysis again.</p><button type="button" className="fe-button" onClick={onResults}>View final results <ArrowRight size={16}/></button></section>
  return <SampleExplorer {...props} result={result} exploration={exploration}/>
}

function SampleExplorer({ result, exploration, onResults, onLab, sampleIndex, guess, revealed, onSample, onGuess, onReveal }: Props & { result: ExplorationResponse; exploration: FeatureExploration }) {
  const sample = exploration.samples[sampleIndex] ?? exploration.samples[0]
  const answer = result.visualisation.test_cases.find(test => test.id === sample.id)
  const classes = result.dataset.classes
  const correct = guess === answer?.true_class_index
  const agreement = guess === answer?.predicted_class_index

  function chooseSample(index: number) {
    onSample(index)
  }

  return <div className="feature-explorer">
    <section className="dashboard-card fe-section">
      <div className="fe-heading">
        <div>
          <h2><Layers size={21}/> Explore feature values</h2>
          <p className="table-caption">Inspect a held-out sample before discovering its class.</p>
        </div>
        <label className="fe-select-label">Test sample
          <select value={sampleIndex} onChange={e => chooseSample(Number(e.target.value))}>
            {exploration.samples.map((s, i) => <option key={s.id} value={i}>Sample {i + 1} of {exploration.samples.length}</option>)}
          </select>
        </label>
      </div>
      {sample.pixels && exploration.pixel_max && <div className="fe-image">
        <svg viewBox={`0 0 ${sample.pixels[0].length} ${sample.pixels.length}`} role="img" aria-label="Unknown handwritten digit" shapeRendering="crispEdges">
          {sample.pixels.flatMap((row, y) => row.map((pixel, x) => {
            const value = Math.round(255 * Math.max(0, Math.min(1, pixel / (exploration.pixel_max ?? 16))))
            return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={`rgb(${value},${value},${value})`}/>
          }))}
        </svg>
        <span>Original pixel values · class hidden</span>
      </div>}
      {exploration.feature_names.length <= 8 && <div className="fe-feature-grid">
        {exploration.feature_names.map((name, i) => <div className="fe-feature" key={i}><span>{name}</span><strong>{formatValue(sample.values[i])}</strong></div>)}
      </div>}
      <h3>Compare with class averages</h3>
      <p className="table-caption">Original feature values, before standardisation. Averages use training samples only. Similar averages are a clue, not the KNN decision rule.</p>
      <div className="fe-table-scroll" tabIndex={0} aria-label="Feature comparison table">
        <table className="fe-table">
          <thead><tr><th scope="col">Feature</th><th scope="col" className="fe-sample-col">Unknown sample</th>{exploration.class_averages.map(c => <th scope="col" key={c.class_index}>{c.class_name}<small>{c.training_samples} training</small></th>)}</tr></thead>
          <tbody>{exploration.feature_names.map((name, i) => <tr key={i}>
            <th scope="row">{name}</th><td className="fe-sample-col">{formatValue(sample.values[i])}</td>
            {exploration.class_averages.map(c => <td key={c.class_index}>{formatValue(c.mean_values?.[i], true)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <section className="dashboard-card fe-section">
      <h2><Brain size={21}/> Make your prediction</h2>
      <p className="table-caption">Based on the feature values, which class do you think this sample belongs to?</p>
      <fieldset className="fe-choices" disabled={revealed}>
        <legend className="fe-sr-only">Choose a class</legend>
        {classes.map((name, index) => <label key={index} className={`fe-choice ${guess === index ? 'fe-selected' : ''}`}>
          <input type="radio" name="feature-prediction" checked={guess === index} onChange={() => onGuess(index)}/><span>{name}</span>
        </label>)}
      </fieldset>
      {!revealed && <button className="fe-button fe-primary" type="button" disabled={guess === null || !answer} onClick={onReveal}>Submit prediction <ArrowRight size={16}/></button>}
      {!answer && <p role="alert">The matching model prediction is unavailable. Run the analysis again.</p>}
      {revealed && answer && guess !== null && <div className="fe-feedback" aria-live="polite">
        <div className="fe-answer-grid">
          <div className="fe-feature"><span>Your prediction</span><strong>{classes[guess]}</strong></div>
          <div className="fe-feature"><span>KNN prediction (K = {result.optimal_model.k})</span><strong>{answer.predicted_class_name}</strong></div>
          <div className="fe-feature"><span>Actual class</span><strong>{answer.true_class_name}</strong></div>
        </div>
        <p className="fe-feedback-line">{correct ? <CheckCircle size={18}/> : <Info size={18}/>} {correct ? 'You classified the sample correctly.' : 'Your prediction differs from the actual class.'}</p>
        <p className="fe-feedback-line"><Info size={18}/> {agreement ? 'Your prediction agrees with KNN.' : 'Your prediction differs from KNN.'} {answer.correct ? 'KNN was correct.' : 'KNN misclassified this sample.'}</p>
        <button type="button" className="fe-button" onClick={() => chooseSample((sampleIndex + 1) % exploration.samples.length)}>{sampleIndex === exploration.samples.length - 1 ? 'Back to first sample' : 'Next sample'} <ArrowRight size={16}/></button>
      </div>}
    </section>
    <div className="fe-footer"><button type="button" className="fe-button fe-primary" onClick={onLab}>Explore classification in KNN Lab <ArrowRight size={16}/></button><button type="button" className="fe-button" onClick={onResults}>View final results <ArrowRight size={16}/></button></div>
  </div>
}
