/**
 * Responsible for managing the application's current stage and navigation.
 * @traceyomphile
 * 26-11-2026
 */

 import { useState } from 'react'
 import type { Stage } from '../types'
 
 export function useWorkflow() {
    const [stage, setStage] = useState<Stage>('source')

    function navigate(nextStage: Stage) {
        setStage(nextStage)
    }

    function restart() {
        setStage('source')
    }

    return {
        stage,
        navigate,
        restart
    }
 }