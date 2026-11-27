/**
 * Responsible for displaying the confusion matrix and the classifiction report.
 * @traceyomphile
 * 27-11-2026
 */

import { Grid3x3, BarChart3 } from 'lucide-react'
import type { AnalysisResponse } from '../../types'

interface Props {
    result: AnalysisResponse | null
}

export default function ClassificationMetrics({result}: Props) {
    const max = result 
        ? Math.max(1, ...result.confusion_matrix.flat())
        : 1

    return (
        <>
            {/* Confusion matrix */}

            <section className='dashboard-card'>

                <h2>
                    <Grid3x3 size={20} />
                    Confusion Matrix
                </h2>

                {result ? (
                    <>
                        <p className='table-caption'>
                            Rows: actual • Columns: predicted
                        </p>

                        <div className='table-scroll'>

                            <table className='matrix-table'>

                                <thead>
                                    <tr>
                                        <th scope='col'>
                                            Actual / Predicted
                                        </th>

                                        {result.dataset.classes.map(c => (
                                            <th scope='col' key={c}>
                                                {c}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {result.confusion_matrix.map((row, i) => (
                                        <tr key={i}>

                                            <th scope='row'>
                                                {result.dataset.classes[i]}
                                            </th>

                                            {row.map((value, j) => (
                                                <td
                                                    key={j}
                                                    style={{
                                                        backgroundColor:
                                                            `rgba(45,83,203,${
                                                                0.06 + 0.9 * value / max
                                                            })`,
                                                        color:
                                                            value / max > 0.55
                                                                ? '#fff'
                                                                : '#172344'
                                                    }}
                                                >
                                                    {value}
                                                </td>
                                            ))}

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>
                    </>
                ) : (
                    <div className='empty-state'>
                        No predictions yet.
                    </div>
                )}
            </section>

            {/* Classification report */}
            <section className='dashboard-card'>

                <h2>
                    <BarChart3 size={20} />
                    Classification report
                </h2>

                {result ? (
                    <div className='table-scroll'>

                        <table className='report-table'>

                            <thead>
                                <tr>
                                    {[
                                        'Class',
                                        'Precision',
                                        'Recall',
                                        'F1-score',
                                        'Support'
                                    ].map(v => (
                                        <th scope='col' key={v}>
                                            {v}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>

                                {Object.entries(
                                    result.classification_report
                                ).map(([label, m]) => 
                                    typeof m === 'number' ? (
                                        <tr
                                            key={label}
                                            className='report-accuracy'
                                        >
                                            <th scope="row">{label}</th>

                                            <td colSpan={3}>
                                                {(m * 100).toFixed(2)}%
                                            </td>

                                            <td>{result.split.test_samples}</td>
                                        </tr>
                                    ) : (
                                        <tr key={label}>
                                            <th scope="row">{label}</th>
                                            <td>{m.precision.toFixed(2)}</td>
                                            <td>{m.recall.toFixed(2)}</td>
                                            <td>{m['f1-score'].toFixed(2)}</td>
                                            <td>{m.support}</td>
                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                ) : (
                    <div className='empty-state'>
                        Metrics appear after analysis.
                    </div>
                )}
            </section>
        </>
    )
}