import { ArrowLeft, ArrowRight, Brain, FlaskConical } from 'lucide-react'
import type { ExplorationResponse } from '../../types'
import ClassificationExplorer from './ClassificationExplorer'

interface Props {
  result: ExplorationResponse | null
  sampleIndex: number
  onSample: (index: number) => void
  guess: number | null
  onGuess: (guess: number) => void
  revealed: boolean
  onReveal: () => void
  onAnalysis: () => void
  onResults: () => void
}

export default function KNNLab({result, sampleIndex, onSample, guess, onGuess, revealed, onReveal, onAnalysis, onResults}: Props) {
  const exploration = result?.feature_exploration
  const sample = exploration?.samples[sampleIndex]
  const test = result?.visualisation.test_cases.find(t => t.id === sample?.id)
  if (!result || !exploration || !sample || !test) return <section className="dashboard-card kl-section"><h2><FlaskConical size={21}/> KNN Lab</h2><p>Run an analysis with the updated backend to explore classification.</p><button type="button" className="kl-button" onClick={onAnalysis}>Back to Analysis</button></section>
  return <div className="knn-lab">
    <section className="dashboard-card kl-section">
      <div className="kl-heading"><div><h2><FlaskConical size={21}/> Classification laboratory</h2><p className="table-caption">{result.dataset.display_name} · Optimal K = {result.optimal_model.k}</p><p className="table-caption">Compare the plots, adjust K, and inspect neighbours in one workspace.</p></div>
      </div>
      {!revealed ? <>
        <h3><Brain size={18}/> Make your prediction</h3>
        <p className="table-caption">Inspect the unknown sample in the plot below, then choose its class. The model prediction and actual class stay hidden until you submit.</p>
        <fieldset className="fe-choices">
          <legend className="fe-sr-only">Choose a class</legend>
          {result.dataset.classes.map((name, index) => <label key={index} className={`fe-choice ${guess === index ? 'fe-selected' : ''}`}>
            <input type="radio" name="lab-prediction" checked={guess === index} onChange={() => onGuess(index)}/><span>{name}</span>
          </label>)}
        </fieldset>
        <div className="ce-lab-actions">
          <button type="button" className="kl-button" onClick={onAnalysis}>Compare feature values in Analysis</button>
          <button type="button" className="fe-button fe-primary" disabled={guess === null} onClick={onReveal}>Submit prediction <ArrowRight size={16}/></button>
        </div>
      </> : guess !== null && <div className="fe-feedback" aria-live="polite">
        <p><strong>Your prediction:</strong> {result.dataset.classes[guess]} · {guess === test.true_class_index ? 'Correct' : 'Incorrect'}</p>
      </div>}
    </section>
    <ClassificationExplorer key={sample.id} result={result} test={test} experiment={exploration.classification_experiments?.find(e => e.id === sample.id)} revealed={revealed} exploration={exploration} sample={sample} sampleControl={<label className="kl-select-label">Test sample<select value={sampleIndex} onChange={e => onSample(Number(e.target.value))}>{exploration.samples.map((s,i) => <option key={s.id} value={i}>Sample {i+1} of {exploration.samples.length}</option>)}</select></label>}/>
    <div className="ce-lab-actions"><button type="button" className="kl-button" onClick={onAnalysis}><ArrowLeft size={16}/> Back to Analysis</button><button type="button" className="kl-button kl-primary" onClick={onResults}>View final results <ArrowRight size={16}/></button></div>
  </div>
}

