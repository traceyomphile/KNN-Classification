/**
 * Responsible for loading animation and its timers.
 * @traceyomphile
 */
import { useEffect, useState } from 'react'

export function useLoadingProgress(active: boolean) {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (!active) return

        const id = setInterval(() => {
            setProgress(p => 
                Math.min(100, p + (100 - p) * 0.18 + 2)
            )
        }, 90)

        return () => {
            clearInterval(id)
            setProgress(0)
        }
    }, [active])

    return progress
}