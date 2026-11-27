/**
 * Responsible for displaying the four statistics card at the top of the dashboard.
 * @traceyomphile
 * 27-11-2026
 */

import {
    Users,
    Layers,
    Tags,
    Target
} from 'lucide-react'

import type {
    DatasetSummary,
    AnalysisResponse
} from '../../types'

interface Props {
    dataset?: Pick<DatasetSummary, 'samples' | 'features' | 'classes'>
    result: AnalysisResponse | null
}

export default function SummaryCards({dataset, result}: Props) {
    const items = [
        {
            label: 'Samples',
            value: dataset?.samples,
            detail: 'Dataset size',
            Icon: Users
        },
        {
            label: 'Features',
            value: dataset?.features,
            detail: 'Input dimension',
            Icon: Layers
        },
        {
            label: 'Classes',
            value: dataset?.classes.length,
            detail: 'Target labels',
            Icon: Tags
        },
        {
            label: 'Test accuracy',
            value: result
                ? `${(
                    result.optimal_model.test_accuracy * 100
                    ).toFixed(2)}%`
                : undefined,
            detail: result
                ? `Optimal K = ${result.optimal_model.k}`
                : 'Run an analysis',
            Icon: Target
        }
    ]

    return (
        <div className='dashboard-stats'>

            {items.map(({ label, value, detail, Icon }) => (
                <div
                    key={label}
                    className='dashboard-card stat-card'
                >
                    <div className='stat-icon'>
                        <Icon size={25} />
                    </div>

                    <div>
                        <span>{label}</span>
                        <strong>{value ?? '–'}</strong>
                        <small>{detail}</small>
                    </div>
                </div>
            ))}
        </div>
    )
}