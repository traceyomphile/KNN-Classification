

import ClassificationMetrics from './ClassificationMetrics'
import NeighbourPlot from './NeighbourPlot'
import type { AnalysisResponse } from '../../types'

export default function AnalysisResults({ result }: { result: AnalysisResponse | null }) {
    return (  
        <div className="dashboard-results">

            <div className="results-heading">
                <h2>Analysis results</h2>

                {result && 
                    <p>{result.split.training_samples} training · {result.split.test_samples} testing samples</p>
                }
            </div>

            <div className="dashboard-bottom">
                <ClassificationMetrics result={result} />
                <NeighbourPlot 
                    key={result 
                        ? `${result.dataset.display_name}-${result.optimal_model.k}` 
                        : 'empty'
                    } 
                    visualisation={result?.visualisation} 
                    classes={result?.dataset.classes ?? []} 
                />
            </div>
        </div>
    ) 
}