import { useEffect, useRef, useState } from 'react'
import type { AnalysisResponse } from '../../types'
import type { ClassificationOption, FeatureExploration } from '../../types'
import { classColour, fmt } from '../../services/classificationService'
import CollapsibleSection from '../common/CollapsibleSection'

type TrainingPoint = AnalysisResponse['visualisation']['training_points'][number]

interface Props {
  option?: ClassificationOption
  revealed: boolean
  active?: boolean
  pointById: ReadonlyMap<number, TrainingPoint>
  rawById: ReadonlyMap<number, number[]>
  activeId?: number
  onInspect: (id: number) => void
  exploration: FeatureExploration
  sample: FeatureExploration['samples'][number]
}

function DigitImage({ values, max, label }: { values: number[]; max: number; label: string }) {
  return <figure className="ni-digit"><svg viewBox="0 0 8 8" role="img" aria-label={label} shapeRendering="crispEdges">
    {values.map((v,i) => {
      const shade = Math.round(Math.max(0, Math.min(1, v / max)) * 255)
      return <rect key={i} x={i % 8} y={Math.floor(i / 8)} width="1" height="1" fill={`rgb(${shade},${shade},${shade})`}/>
    })}
  </svg><figcaption>{label}</figcaption></figure>
}

export default function NeighbourInspector({option, revealed, pointById, rawById, activeId, onInspect, exploration, sample, active = true}: Props) {
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!active) return
    const list = listRef.current
    const row = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!list || !row) return
    const outer = list.getBoundingClientRect(), inner = row.getBoundingClientRect()
    if (inner.top < outer.top) list.scrollTop += inner.top - outer.top
    else if (inner.bottom > outer.bottom) list.scrollTop += inner.bottom - outer.bottom
  }, [activeId, revealed, option, active])
  const rank = activeId === undefined ? -1 : option?.training_ids.indexOf(activeId) ?? -1
  const activePoint = activeId === undefined ? undefined : pointById.get(activeId)
  const activeValues = activeId === undefined ? undefined : rawById.get(activeId)
  const hasValues = activeValues?.length === exploration.feature_names.length && sample.values.length === exploration.feature_names.length
  const digitMax = exploration.pixel_max
  const showDigits = !!sample.pixels && sample.values.length === 64 && activeValues?.length === 64 && typeof digitMax === 'number' && digitMax > 0

  return <aside className="ni-panel" aria-label="Neighbour inspector">
    <header className="ni-heading"><h3>Neighbour inspector</h3><p className="table-caption">Select a row or a highlighted graph point.</p></header>
    {!revealed || !option ? <p className="ni-empty">Reveal classification to inspect the nearest neighbours.</p> : <>
      <div className="ni-list" ref={listRef} role="group" aria-label="Ranked nearest neighbours">
        {option.training_ids.map((id,i) => {
          const point = pointById.get(id)
          const selected = id === activeId
          return <button type="button" key={id} className="ni-row" aria-pressed={selected} onClick={() => onInspect(id)}>
            <span className="ni-rank">#{i+1}</span>
            <span className="ni-class"><i style={{background:point ? classColour(point.class_index) : '#94a3b8'}}/><span>{point?.class_name ?? `Sample ${id}`}</span></span>
            <span className="ni-distance" title="Standardised Euclidean distance">{fmt(option.distances[i])}</span>
          </button>
        })}
      </div>
      {rank >= 0 && <div className="ni-detail">
        <div className="ni-detail-heading" aria-live="polite"><div><h4>Neighbour #{rank+1}</h4><p style={{color:activePoint ? classColour(activePoint.class_index) : undefined}}>{activePoint?.class_name ?? 'Unknown class'}</p></div><div className="ni-distance-summary"><span>Distance</span><strong>{fmt(option.distances[rank])}</strong></div></div>
        <p className="table-caption">Training sample ID: {activeId} · Full standardised Euclidean distance</p>
        {showDigits && activeValues && digitMax && <div className="ni-digits"><DigitImage values={sample.values} max={digitMax} label="Test digit"/><DigitImage values={activeValues} max={digitMax} label="Neighbour digit"/></div>}
        <CollapsibleSection className="ni-comparison" title={`Compare features (${exploration.feature_names.length})`} open={comparisonOpen} onOpenChange={setComparisonOpen}>
          {hasValues && activeValues ? <div className="ni-feature-scroll"><table className="ni-feature-table"><thead><tr><th scope="col">Feature</th><th scope="col">Test</th><th scope="col">Neighbour</th><th scope="col">Δ (N−T)</th></tr></thead><tbody>
            {exploration.feature_names.map((name,i) => <tr key={i}><th scope="row">{name}</th><td>{fmt(sample.values[i])}</td><td>{fmt(activeValues[i])}</td><td>{fmt(activeValues[i]-sample.values[i])}</td></tr>)}
          </tbody></table></div> : <p className="table-caption">Raw neighbour values unavailable. Run a fresh analysis using the Stage 3 backend.</p>}
          <p className="table-caption">Differences use original values, not the scaled values used by KNN.</p>
        </CollapsibleSection>
      </div>}
    </>}
  </aside>
}
