import { memo, useState } from 'react'
import { Activity, RotateCcw } from 'lucide-react'
import type { AnalysisResponse } from '../../types'
import type { ClassificationExperiment, ClassificationOption } from '../../types'

type TrainingPoint = AnalysisResponse['visualisation']['training_points'][number]
type TestCase = AnalysisResponse['visualisation']['test_cases'][number]
const PALETTE = ['#2563eb', '#059669', '#d97706', '#9333ea', '#db2777', '#0891b2', '#dc2626', '#65a30d', '#6366f1', '#a16207']
function classColour(index: number) { return PALETTE[index] ?? `hsl(${(index * 137.508) % 360}, 65%, 45%)` }
const px = (x: number) => 48 + x * 300
const py = (y: number) => 328 - y * 300

const TrainingLayer = memo(function TrainingLayer({ points }: { points: TrainingPoint[] }) {
  return <g>{points.map(p => <circle key={p.id} cx={px(p.x)} cy={py(p.y)} r={points.length > 1500 ? 1.5 : 2.8} fill={classColour(p.class_index)} opacity={.55}/>)}</g>
})

function ClassificationPlot({ points, test, option, after, revealed, predictedName }: {
  points: TrainingPoint[]; test: TestCase; option?: ClassificationOption; after: boolean; revealed: boolean; predictedName?: string
}) {
  const visible = after && revealed && !!option
  const indexed = new Map(points.map(p => [p.id, p]))
  const neighbours = visible ? option.training_ids.map(id => indexed.get(id)).filter((p): p is TrainingPoint => !!p) : []
  const label = after ? 'After classification' : 'Before classification'
  return <figure className="ce-figure">
    <figcaption><strong>{label}</strong><span>{!after ? 'Unknown sample' : visible ? `Predicted: ${predictedName ?? "Unknown"}` : 'Submit your prediction to reveal'}</span></figcaption>
    {(!after || visible) ? <svg viewBox="0 0 380 375" role="img" aria-label={`${label}; PCA projection of the same training points and selected test sample`}>
      <rect x="48" y="28" width="300" height="300" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
      {[0,.25,.5,.75,1].map(t => <g key={t} stroke="#cbd5e1" strokeWidth=".6"><line x1={px(t)} x2={px(t)} y1="28" y2="328"/><line x1="48" x2="348" y1={py(t)} y2={py(t)}/></g>)}
      <TrainingLayer points={points}/>
      {neighbours.map(p => <line key={`line-${p.id}`} x1={px(test.x)} y1={py(test.y)} x2={px(p.x)} y2={py(p.y)} stroke={classColour(p.class_index)} strokeWidth="1.2" opacity=".75" strokeDasharray="4 2"/>)}
      {neighbours.map(p => <circle key={`ring-${p.id}`} cx={px(p.x)} cy={py(p.y)} r="5" fill={classColour(p.class_index)} stroke="#0f172a" strokeWidth=".8"/>)}
      <circle cx={px(test.x)} cy={py(test.y)} r="7.5" fill={visible ? classColour(option.predicted_class_index) : '#111827'} stroke="#fff" strokeWidth="2.2"/>
      <text x="198" y="355" textAnchor="middle" fill="currentColor" fontSize="12">PC 1</text>
      <text transform="translate(17 178) rotate(-90)" textAnchor="middle" fill="currentColor" fontSize="12">PC 2</text>
    </svg> : <div className="ce-locked">Classification hidden until you submit your guess.</div>}
  </figure>
}

export default function ClassificationExplorer({ result, test, experiment, revealed }: {
  result: AnalysisResponse; test: TestCase; experiment?: ClassificationExperiment; revealed: boolean
}) {
  const options = experiment?.options ?? []
  const optimal = result.optimal_model.k
  const [selectedK, setSelectedK] = useState(optimal)
  const index = Math.max(0, options.findIndex(o => o.k === selectedK))
  const option = options[index]
  const classes = result.dataset.classes
  const points = result.visualisation.training_points
  const scores = result.k_results.find(point => point.k === option?.k)
  const winner = option?.predicted_class_index
  const maxVotes = option ? Math.max(...option.vote_counts) : 0
  const tied = option ? option.vote_counts.filter(v => v === maxVotes).length > 1 : false
  const mismatch = option && option.vote_counts[option.predicted_class_index] !== maxVotes

  return <section className="dashboard-card fe-section classification-explorer">
    <h2><Activity size={21}/> Before &amp; after classification</h2>
    <p className="table-caption">Both plots use the same PCA projection and scale. Lines identify neighbours selected in the full standardised feature space, not by the apparent 2D distance.</p>
    {!options.length && <p role="status">Interactive K data is unavailable. Update the backend and run a fresh analysis.</p>}
    <div className="ce-plots">
      <ClassificationPlot points={points} test={test} after={false} revealed={false}/>
      <ClassificationPlot points={points} test={test} option={option} after revealed={revealed} predictedName={winner === undefined ? undefined : classes[winner]}/>
    </div>
    <div className="ce-legend" aria-label="Class colour legend">
      {classes.map((name,i) => <span key={i}><i style={{background:classColour(i)}}/>{name}</span>)}
      <span><i style={{background:'#111827'}}/>Unknown sample</span>
    </div>
    {revealed && option && winner !== undefined && <>
      <h3>Experiment with K</h3>
      <p className="table-caption">Change K to see how the same sample's neighbours, votes and predicted class change. This does not change the optimal model or Results.</p>
      <div className="ce-controls">
        <label htmlFor="ce-k">K = <strong>{option.k}</strong>{option.k === optimal ? ' (optimal)' : ''}</label>
        <button className="fe-button" type="button" onClick={() => setSelectedK(optimal)} disabled={option.k === optimal}><RotateCcw size={15}/> Reset to optimal K</button>
        <input id="ce-k" aria-label="Number of neighbours" aria-valuetext={`K = ${option.k}`} type="range" min={0} max={options.length-1} step={1} value={index} disabled={options.length < 2} onChange={e => setSelectedK(options[Number(e.target.value)].k)}/>
        <div className="ce-range"><span>K = {options[0].k}</span><span>K = {options[options.length-1].k}</span></div>
      </div>
      <div className="fe-answer-grid" aria-live="polite">
        <div className="fe-feature"><span>Predicted class at K = {option.k}</span><strong style={{color:classColour(winner)}}>{classes[winner]}</strong></div>
        <div className="fe-feature"><span>Actual class</span><strong>{test.true_class_name}</strong></div>
        <div className="fe-feature"><span>Classification</span><strong>{winner === test.true_class_index ? 'Correct' : 'Incorrect'}</strong></div>
      </div>
      {scores && <p className="table-caption">Accuracy at this K from the evaluation: CV {(scores.cv_accuracy * 100).toFixed(2)}% · Test {(scores.test_accuracy * 100).toFixed(2)}%.</p>}
      <h3>Neighbour votes</h3>
      <div className="ce-votes">{classes.map((name,i) => <div className="ce-vote" key={i}>
        <span>{name}</span><div className="ce-track"><div style={{width:`${(option.vote_counts[i] ?? 0)/option.k*100}%`,background:classColour(i)}}/></div><strong>{option.vote_counts[i] ?? 0}/{option.k}</strong>
      </div>)}</div>
      {mismatch ? <p className="table-caption">The fitted optimal model's prediction is retained. Equal-distance neighbour ties can cause different selections in the library's prediction and neighbour-query routines.</p> : tied && <p className="table-caption">Vote tie: uniform KNN uses the lowest encoded class index among tied classes.</p>}
      <p className="table-caption">Vote fractions describe neighbour agreement, not calibrated probabilities. With equal-distance boundary ties, neighbour membership may change between K values.</p>
    </>}
  </section>
}
