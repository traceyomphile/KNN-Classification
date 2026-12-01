import { memo, useId, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, RotateCcw } from 'lucide-react'
import type { AnalysisResponse, ClassificationExperiment, ClassificationOption, FeatureExploration, ClassificationPoint } from '../../types'
import NeighbourInspector from './NeighbourInspector'
import ClassificationAnimation from './ClassificationAnimation'
import { useClassificationAnimation } from '../../hooks/useClassification'
import { classColour, fmt } from '../../services/classificationService'

type TrainingPoint = AnalysisResponse['visualisation']['training_points'][number]
type TestCase = ClassificationPoint
const px = (x: number) => 48 + x * 300
const py = (y: number) => 328 - y * 300

const TrainingLayer = memo(function TrainingLayer({ points }: { points: TrainingPoint[] }) {
  return <g>{points.map(p => <circle key={p.id} cx={px(p.x)} cy={py(p.y)} r={points.length > 1500 ? 1.5 : 2.8} fill={classColour(p.class_index)} opacity={.55}/>)}</g>
})

type Axes = { xLabel: string; yLabel: string; xTicks?: number[]; yTicks?: number[] }

function ClassificationPlot({ points, test, option, after, revealed, predictedName, axes, inspectedId, onInspect, complete = true }: {
  points: TrainingPoint[]; test: TestCase; option?: ClassificationOption; after: boolean; revealed: boolean; predictedName?: string; axes: Axes; inspectedId?: number; onInspect?: (id: number) => void; complete?: boolean
}) {
  const visible = after && revealed && !!option
  const indexed = new Map(points.map(p => [p.id, p]))
  const neighbours = visible ? option.training_ids.map(id => indexed.get(id)).filter((p): p is TrainingPoint => !!p) : []
  const label = after ? 'After classification' : 'Before classification'
  return <figure className={`ce-figure ${after ? "ce-after" : "ce-before"}`}>
    <figcaption><strong>{label}</strong><span>{!after ? 'Unknown sample' : visible ? (complete ? `Predicted: ${predictedName ?? "Unknown"}` : `Finding neighbours (${option.training_ids.length})`) : 'Reveal classification to view'}</span></figcaption>
    {(!after || visible) ? <svg viewBox="0 0 380 375" role={visible ? "group" : "img"} aria-label={`${label}; same training points and selected test sample`}>
      <rect x="48" y="28" width="300" height="300" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
      {[0,.25,.5,.75,1].map(t => <g key={t} stroke="#cbd5e1" strokeWidth=".6"><line x1={px(t)} x2={px(t)} y1="28" y2="328"/><line x1="48" x2="348" y1={py(t)} y2={py(t)}/></g>)}
      <TrainingLayer points={points}/>
      {neighbours.map(p => <line key={`line-${p.id}`} x1={px(test.x)} y1={py(test.y)} x2={px(p.x)} y2={py(p.y)} stroke={classColour(p.class_index)} strokeWidth={p.id === inspectedId ? 2 : 1.2} opacity={p.id === inspectedId ? 1 : .6} strokeDasharray={p.id === inspectedId ? undefined : '4 2'} pointerEvents="none"/>)}
      {neighbours.map(p => {
        const selected = p.id === inspectedId
        const rank = (option?.training_ids.indexOf(p.id) ?? -1) + 1
        return <g key={`neighbour-${p.id}`} className="ce-neighbour-marker" role="button" tabIndex={0} aria-pressed={selected} aria-label={`Neighbour ${rank}, ${p.class_name}`} onClick={() => onInspect?.(p.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect?.(p.id) } }}>
          <title>{`Neighbour #${rank} · ${p.class_name} · sample ${p.id}`}</title>
          <circle cx={px(p.x)} cy={py(p.y)} r="8" fill="transparent"/>
          <circle cx={px(p.x)} cy={py(p.y)} r="4.5" fill={classColour(p.class_index)} stroke="#fff" strokeWidth="1"/>
          {selected && <><circle cx={px(p.x)} cy={py(p.y)} r="9" fill="none" stroke={classColour(p.class_index)} strokeWidth="1.7" strokeDasharray="3 2"/><text x={px(p.x)+10} y={py(p.y)-10} fontSize="10" fontWeight="700" fill={classColour(p.class_index)} stroke="#fff" strokeWidth="2.5" paintOrder="stroke">#{rank}</text></>}
        </g>
      })}
      <path d={`M ${px(test.x)} ${py(test.y)-9} L ${px(test.x)+9} ${py(test.y)} L ${px(test.x)} ${py(test.y)+9} L ${px(test.x)-9} ${py(test.y)} Z`} fill={visible && complete ? classColour(option.predicted_class_index) : '#111827'} stroke="#fff" strokeWidth="2" pointerEvents="none"><title>{visible && complete ? `Predicted test sample: ${predictedName}` : 'Unknown test sample'}</title></path>
      {axes.xTicks?.map((v,i) => <text key={i} x={px(i/4)} y="341" textAnchor="middle" fill="currentColor" fontSize="10">{fmt(v)}</text>)}
      {axes.yTicks?.map((v,i) => <text key={i} x="44" y={py(i/4)+3} textAnchor="end" fill="currentColor" fontSize="10">{fmt(v)}</text>)}
      <text x="198" y="359" textAnchor="middle" fill="currentColor" fontSize="12">{axes.xLabel}</text>
      <text transform="translate(9 178) rotate(-90)" textAnchor="middle" fill="currentColor" fontSize="12">{axes.yLabel}</text>
    </svg> : <div className="ce-locked">Classification hidden until you submit your prediction.</div>}
  </figure>
}

export interface ClassificationExplorerProps {
  result: AnalysisResponse
  test: TestCase
  experiment?: ClassificationExperiment
  revealed: boolean
  exploration: FeatureExploration
  sample: FeatureExploration['samples'][number]
  initialK?: number
  // UI only: render the test-sample selector inside the workspace controls.
  sampleControl?: ReactNode
  // UI only: false pauses playback while a parent panel is hidden.
  active?: boolean
}

export default function ClassificationExplorer({
  result, test, experiment, revealed, exploration, sample,
  initialK, sampleControl, active = true,
}: ClassificationExplorerProps) {
  const sliderId = useId()
  const [showBefore, setShowBefore] = useState(false)
  const displayBefore = showBefore || !revealed
  const [tool, setTool] = useState<"inspect" | "animation" | "stats">("inspect")
  const options = experiment?.options ?? []
  const optimal = result.optimal_model.k
  const [selectedK, setSelectedK] = useState(initialK ?? optimal)
  const index = Math.max(0, options.findIndex(o => o.k === selectedK))
  const option = options[index]
  const classes = result.dataset.classes
  const sourcePoints = result.visualisation.training_points
  const [mode, setMode] = useState<'pca' | 'features'>('features')
  const [xAxis, setXAxis] = useState(0)
  const [yAxis, setYAxis] = useState(1)
  const [inspected, setInspected] = useState<number | undefined>(undefined)
  const rawById = useMemo(() => new Map((exploration.training_values ?? []).map(p => [p.id, p.values])), [exploration.training_values])
  const pointById = useMemo(() => new Map(sourcePoints.map(p => [p.id, p])), [sourcePoints])
  const featureNames = exploration.feature_names
  const rawIssue = useMemo(() => {
    if (featureNames.length < 2) return 'At least two named features are needed.'
    if (!exploration.training_values?.length) return 'The analysis response is missing feature_exploration.training_values.'
    if (!sourcePoints.length) return 'The analysis response contains no plotted training points.'
    const valid = (values: number[] | undefined) => values?.length === featureNames.length && values.every(Number.isFinite)
    if (!sourcePoints.every(p => valid(rawById.get(p.id)))) return 'Raw training values are incomplete or do not match the plotted sample IDs.'
    if (!exploration.samples.every(s => valid(s.values))) return 'Raw test sample values do not match the feature names.'
    return null
  }, [featureNames, exploration.training_values, exploration.samples, sourcePoints, rawById])
  const hasRaw = rawIssue === null
  const activeMode = hasRaw ? mode : 'pca'

  function changeAxis(axis: 'x' | 'y', value: number) {
    if (!hasRaw || !Number.isInteger(value) || value < 0 || value >= featureNames.length) return
    if (axis === 'x') {
      if (value === yAxis) setYAxis(xAxis)
      setXAxis(value)
    } else {
      if (value === xAxis) setXAxis(yAxis)
      setYAxis(value)
    }
    setMode('features')
  }
  const axesView = useMemo(() => {
    const loX = Math.min(0, test.x), hiX = Math.max(1, test.x)
    const loY = Math.min(0, test.y), hiY = Math.max(1, test.y)
    const span = Math.max(hiX-loX, hiY-loY)
    const projectPca = (p: {x:number; y:number}) => span === 1 ? {x:p.x,y:p.y} : ({x:.5+.9*(p.x-(loX+hiX)/2)/span,y:.5+.9*(p.y-(loY+hiY)/2)/span})
    const pca = { points: span === 1 ? sourcePoints : sourcePoints.map(p => ({...p,...projectPca(p)})), test: {...test,...projectPca(test)}, axes: {xLabel:'PC 1', yLabel:'PC 2'} as Axes }
    if (activeMode !== 'features') return pca
    function limits(axis: number) {
      let lo = Infinity, hi = -Infinity
      for (const values of rawById.values()) { lo = Math.min(lo, values[axis]); hi = Math.max(hi, values[axis]) }
      for (const s of [sample, ...exploration.samples]) { lo = Math.min(lo, s.values[axis]); hi = Math.max(hi, s.values[axis]) }
      const pad = hi === lo ? Math.max(Math.abs(lo)*.05, .5) : (hi-lo)*.05
      return [lo-pad, hi+pad] as const
    }
    const [xMin,xMax] = limits(xAxis), [yMin,yMax] = limits(yAxis)
    const project = (v: number[]) => ({x:(v[xAxis]-xMin)/(xMax-xMin), y:(v[yAxis]-yMin)/(yMax-yMin)})
    return { points: sourcePoints.map(p => ({...p, ...project(rawById.get(p.id)!)})), test: {...test, ...project(sample.values)}, axes: {xLabel:exploration.feature_names[xAxis], yLabel:exploration.feature_names[yAxis], xTicks:Array.from({length:5},(_,i)=>xMin+(xMax-xMin)*i/4), yTicks:Array.from({length:5},(_,i)=>yMin+(yMax-yMin)*i/4)} }
  }, [activeMode,sourcePoints,test,rawById,exploration.samples,exploration.feature_names,sample,xAxis,yAxis])
  const animation = useClassificationAnimation(option?.k ?? 0, revealed && !!option, `${test.id}:${option?.k ?? 0}`, active && tool === "animation")
  const visibleOption = useMemo(() => {
    if (!option) return undefined
    const count = Math.min(animation.step, option.k)
    if (animation.complete) return option
    const ids = option.training_ids.slice(0, count)
    const votes = classes.map((_, i) => ids.filter(id => pointById.get(id)?.class_index === i).length)
    return {...option, training_ids: ids, distances: option.distances.slice(0, count), vote_counts: votes}
  }, [option, animation.step, animation.complete, classes, pointById])
  const activeId = visibleOption?.training_ids.includes(inspected ?? -1) ? inspected : visibleOption?.training_ids[0]

  const scores = result.k_results.find(point => point.k === option?.k)
  const winner = option?.predicted_class_index
  const maxVotes = option ? Math.max(...option.vote_counts) : 0
  const tied = option ? option.vote_counts.filter(v => v === maxVotes).length > 1 : false
  const mismatch = option && option.vote_counts[option.predicted_class_index] !== maxVotes

  function inspectNeighbour(id: number) {
    setInspected(id)
    setTool('inspect')
  }
  const available = revealed && !!option && winner !== undefined
  const activeTool = available ? tool : 'inspect'
  const votePanel = option ? <div className="ce-vote-panel">
      <h3>Neighbour votes</h3>
      <div className="ce-votes">{classes.map((name,i) => <div className="ce-vote" key={i}>
        <span>{name}</span><div className="ce-track"><div style={{width:`${(visibleOption?.vote_counts[i] ?? 0)/option.k*100}%`,background:classColour(i)}}/></div><strong>{visibleOption?.vote_counts[i] ?? 0}/{option.k}</strong>
      </div>)}</div>
  </div> : null

  return <section className="dashboard-card kl-section classification-explorer">
    <h2><Activity size={21}/> Classification workspace</h2>
    <p className="table-caption">Changing the axes or K here does not change the fitted optimal model. Neighbours are selected using all standardised features.</p>
    <div className="ce-workspace-controls">
      {sampleControl}
    <div className="ce-axis-toolbar">
      <div className="ce-axis-modes" role="group" aria-label="Plot mode">
        <button type="button" className="kl-button" aria-pressed={activeMode === 'features'} disabled={!hasRaw} onClick={() => setMode('features')}>Original features</button>
        <button type="button" className="kl-button" aria-pressed={activeMode === 'pca'} onClick={() => setMode('pca')}>PCA (PC 1 vs PC 2)</button>
      </div>
      <div className="ce-axis-controls">
        <label>X axis
          <select value={xAxis} disabled={!hasRaw} onChange={e => changeAxis('x', Number(e.target.value))}>
            {featureNames.map((name, i) => <option key={i} value={i}>{name}</option>)}
          </select>
        </label>
        <label>Y axis
          <select value={yAxis} disabled={!hasRaw} onChange={e => changeAxis('y', Number(e.target.value))}>
            {featureNames.map((name, i) => <option key={i} value={i}>{name}</option>)}
          </select>
        </label>
      </div>
      {activeMode === 'pca' && hasRaw && <p className="table-caption">PCA is active. Choose either named feature or select Original features to switch back.</p>}
      {rawIssue && <p className="ce-axis-warning" role="status">{rawIssue} Update the backend or check the analysis response, then run a fresh analysis. PCA remains available.</p>}
    </div>
    {!options.length && <p role="status">Interactive K data is unavailable. Update the backend and run a fresh analysis.</p>}
    {revealed && option && <>
      <div className="ce-controls">
        <label htmlFor={sliderId}>K = <strong>{option.k}</strong>{option.k === optimal ? ' (optimal)' : ''}</label>
        <button className="kl-button" type="button" onClick={() => setSelectedK(optimal)} disabled={option.k === optimal}><RotateCcw size={15}/> Reset to optimal K</button>
        <input id={sliderId} aria-label="Number of neighbours" aria-valuetext={`K = ${option.k}`} type="range" min={0} max={options.length-1} step={1} value={index} disabled={options.length < 2} onChange={e => setSelectedK(options[Number(e.target.value)].k)}/>
        <div className="ce-range"><span>K = {options[0].k}</span><span>K = {options[options.length-1].k}</span></div>
      </div>
    </>}
      {revealed && <label className="ce-show-before"><input type="checkbox" checked={showBefore} onChange={e => setShowBefore(e.target.checked)}/> Show before-classification plot</label>}
    </div>
    <div className={`ce-workspace ${displayBefore ? '' : 'ce-single-plot'}`}>
      {displayBefore && <ClassificationPlot points={axesView.points} test={axesView.test} after={false} revealed={false} axes={axesView.axes}/>}
      <ClassificationPlot points={axesView.points} test={axesView.test} option={visibleOption} after revealed={revealed} complete={animation.complete} predictedName={winner === undefined ? undefined : classes[winner]} axes={axesView.axes} inspectedId={activeId} onInspect={inspectNeighbour}/>
      <div className="ce-tools" role="region" aria-label="Classification tools">
        <div className="ce-tool-switch" role="group" aria-label="Workspace view">
          {(['inspect','animation','stats'] as const).map(t => <button key={t} type="button" className="kl-button" aria-pressed={activeTool === t} disabled={t !== 'inspect' && !available} onClick={() => setTool(t)}>{t === 'inspect' ? 'Inspect' : t === 'animation' ? 'Animation' : 'Statistics'}</button>)}
        </div>
        <div className="ce-tool-panel" hidden={activeTool !== 'inspect'}>
          <NeighbourInspector option={visibleOption} revealed={revealed} pointById={pointById} rawById={rawById} activeId={activeId} onInspect={inspectNeighbour} exploration={exploration} sample={sample} active={active && activeTool === "inspect"}/>
        </div>
        <div className="ce-tool-panel" hidden={activeTool !== 'animation'}>
          {available && option && <><ClassificationAnimation animation={animation} k={option.k}/>{votePanel}</>}
        </div>
        <div className="ce-tool-panel ce-statistics" hidden={activeTool !== 'stats'}>
          {available && option && winner !== undefined && <>
            {!animation.complete && <p className="table-caption">Classification is in progress. Finish playback to reveal the prediction.</p>}
      {animation.complete && scores && <p className="table-caption">Original dataset evaluation at this K: CV {(scores.cv_accuracy * 100).toFixed(2)}% · Test {(scores.test_accuracy * 100).toFixed(2)}%.</p>}
            {votePanel}
            {animation.complete && <p className="table-caption">Nearest neighbour distance: {fmt(option.distances[0])} · Winning vote share: {(maxVotes/option.k*100).toFixed(1)}%.</p>}
      {animation.complete && (mismatch ? <p className="table-caption">The fitted optimal model's prediction is retained. Equal-distance neighbour ties can cause different selections in the library's prediction and neighbour-query routines.</p> : tied && <p className="table-caption">Vote tie: uniform KNN uses the lowest encoded class index among tied classes.</p>)}
      <p className="table-caption">Vote fractions describe neighbour agreement, not calibrated probabilities. With equal-distance boundary ties, neighbour membership may change between K values.</p>
          </>}
        </div>
      </div>
    </div>
    <div className="ce-legend" aria-label="Class and marker legend">
      {classes.map((name,i) => <span key={i}><i style={{background:classColour(i)}}/>{name}</span>)}
      {(displayBefore || !animation.complete) && <span><i className="ce-legend-diamond" style={{background:'#111827'}}/>Unknown test sample</span>}
      {animation.complete && winner !== undefined && <span><i className="ce-legend-diamond" style={{background:classColour(winner)}}/>Predicted test sample</span>}
      <span><i className="ce-legend-neighbour"/>Nearest neighbour</span>
      <span><i className="ce-legend-ring"/>Inspected neighbour</span>
    </div>
    {available && option && winner !== undefined && <>
      {animation.complete && <div className="kl-answer-grid" aria-live="polite">
        <div className="kl-feature"><span>Predicted class at K = {option.k}</span><strong style={{color:classColour(winner)}}>{classes[winner]}</strong></div>
        <div className="kl-feature"><span>Actual class</span><strong>{test.true_class_name ?? "Unknown — custom sample"}</strong></div>
        <div className="kl-feature"><span>Classification</span><strong>{test.true_class_index === undefined ? 'Not evaluated' : winner === test.true_class_index ? 'Correct' : 'Incorrect'}</strong></div>
      </div>}
    </>}
  </section>
}
