import { useEffect, useState } from 'react'

export function useClassificationAnimation(k: number, enabled: boolean, identity: string, active = true) {
  const end = k + 1
  const [state, setState] = useState({ identity, step: end, playing: false })
  const [speed, setSpeed] = useState(1)
  const current = state.identity === identity ? state : { identity, step: end, playing: false }
  const step = enabled ? Math.min(current.step, end) : 0
  const playing = enabled && active && current.playing && step < end
  
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setState(s => s.identity !== identity ? s : {
      ...s, step: Math.min(s.step + 1, end), playing: s.step + 1 < end,
    }), 650 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, identity, step, end, speed])
  
  function seek(value: number) {
    setState({ identity, step: Math.max(0, Math.min(end, value)), playing: false })
  }
  
  function toggle() {
    setState({ identity, step: step >= end ? 0 : step, playing: !playing })
  }
  
  return { step, end, playing, speed, setSpeed, seek, toggle, complete: enabled && step === end }
}