import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { useClassificationAnimation } from '../../hooks/useClassification'


export default function ClassificationAnimation({ animation, k }: { animation: ReturnType<typeof useClassificationAnimation>; k: number }) {
  const { step, end, playing, speed, setSpeed, seek, toggle } = animation
  return <section className="ce-animation" aria-label="Classification animation">
    <div className="ce-animation-heading"><div><h3>Classification animation</h3><p className="table-caption" aria-live="polite">{step === 0 ? 'Unknown sample — no neighbours revealed.' : step === end ? 'Classification complete.' : `Neighbour ${step} of ${k} identified. Votes are accumulating.`}</p></div><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label></div>
    <div className="ce-animation-controls">
      <button type="button" className="kl-button" onClick={() => seek(0)}><RotateCcw size={15}/> Reset</button>
      <button type="button" className="kl-button" disabled={step === 0} onClick={() => seek(step-1)}><SkipBack size={15}/> Previous</button>
      <button type="button" className="kl-button kl-primary" onClick={toggle}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? 'Pause' : step === end ? 'Replay' : 'Play'}</button>
      <button type="button" className="kl-button" disabled={step === end} onClick={() => seek(step+1)}>Next <SkipForward size={15}/></button>
      <button type="button" className="kl-button" disabled={step === end} onClick={() => seek(end)}>Show result</button>
    </div>
    <label className="ce-animation-progress">Step {step} / {end}<input aria-label="Animation step" type="range" min={0} max={end} value={step} onChange={e => seek(Number(e.target.value))}/></label>
  </section>
}
