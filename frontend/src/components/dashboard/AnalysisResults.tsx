
import ClassificationMetrics from './ClassificationMetrics'
import NeighbourPlot from './NeighbourPlot'
import CollapsibleSection from '../common/CollapsibleSection'
import type { AnalysisResponse } from '../../types'

export default function AnalysisResults({ result }: { result: AnalysisResponse | null }) {
    return (  
        <div className="dashboard-results cr-results">

            <div className="results-heading">
                <h2>Analysis results</h2>

                {result && 
                    <p>{result.split.training_samples} training · {result.split.test_samples} testing samples</p>
                }
            </div>

            <CollapsibleSection
                title="Classification metrics"
                description="Confusion matrix and classification report"
                defaultOpen
            >
                <div className="dashboard-bottom cr-metrics">
                    <ClassificationMetrics result={result} />
                </div>
            </CollapsibleSection>

            <CollapsibleSection
                title="Detailed neighbour visualisation"
                description="Explore the fitted optimal model"
            >
                <div className="cr-neighbour-visualisation">
                    <NeighbourPlot
                        key={result
                            ? `${result.dataset.display_name}-${result.optimal_model.k}`
                            : 'empty'
                        }
                        visualisation={result?.visualisation}
                        classes={result?.dataset.classes ?? []}
                    />
                </div>
            </CollapsibleSection>
        </div>
    ) 
}
