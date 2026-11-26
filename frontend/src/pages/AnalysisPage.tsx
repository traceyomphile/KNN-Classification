/**
 * Responsible for connecting components, hooks and services together.
 * @traceyomphile
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import SplashScreen from '../components/layout/SplashScreen'
import StepHeader from '../components/layout/StepHeader'

import LoadingBar from '../components/common/LoadingBar'
import BackButton from '../components/common/BackButton'
import ErrorBlock from '../components/common/ErrorBlock'

import DataSourcePanel from '../components/dataset/DataSourcePanel'
import DatasetSelectPanel from '../components/dataset/DatasetSelectPanel'

import ConfigPanel from '../components/analysis/ConfigPanel'
import KSearchViz from '../components/analysis/KSearchViz'
import KnnFitPredictViz from '../components/analysis/KNNFitPredictViz'
import ResultsPanel from '../components/analysis/ResultsPanel'

import { useWorkflow } from '../hooks/useWorkflow'
import { useAnalysis } from '../hooks/useAnalysis'
import { useLoadingProgress } from '../hooks/useLoadingProgress'
import { useDatasets } from '../hooks/useDatasets'

import { analysisService } from '../services/analysisService'
import type { AnalysisSource } from '../services/analysisService'

import type { DatasetName, RunConfig } from '../types'

export default function AnalysisPage() {
    const { stage, navigate, restart } = useWorkflow()
    const { result, error, execute, reset } = useAnalysis(analysisService)
    const { 
        datasets, 
        isLoading: datasetsLoading, 
        error: datasetsError, 
        loadDatasets 
    } = useDatasets()
    const progress = useLoadingProgress(stage === 'loading')

    const [showSplash, setShowSplash] = useState(true)
    const [dataset, setDataset] = useState<DatasetName>('iris')

    const [uploadedFile, setUploadedFile] = useState<File | null>(null)

    const [config, setConfig] = useState<RunConfig>({ train_ratio: 0.8, max_k: 25 })
    
    // Loading stage transition
    useEffect(() => {
        if (stage !== 'loading' || progress < 100) return 

        const timeout = setTimeout(() => {
            navigate('configure')
        }, 250)

        return () => clearTimeout(timeout)
    }, [stage, progress, navigate])

    // Event handlers
    function handleStandardDatasets() {
        reset()
        setUploadedFile(null)
        navigate('select')
        void loadDatasets()
    }

    function handleUploadedDataset(file: File) {
        reset()
        setUploadedFile(file)
        navigate('configure')
    }
  
    function handleDatasetSelect(nextDataset: DatasetName) {
        reset()
        setUploadedFile(null)
        setDataset(nextDataset)
        navigate('loading')
    }

    function handleRun() {
        const source: AnalysisSource = uploadedFile
            ? { kind: 'uploaded', file: uploadedFile}
            : { kind: 'standard', dataset }

        navigate('search')
        void execute(source, config)
    }

    function handleConfigBack() {
        reset()

        if (uploadedFile) {
            setUploadedFile(null)
            navigate('source')
        } else {
            navigate('select')
        }
    }

    function handleSearchBack() {
        reset()
        navigate('configure')
    }

    function handleRestart() {
        reset()
        setUploadedFile(null)
        restart()
    }

    // render
    return (
        <div className="min-h-screen bg-ink bg-grid bg-grid text-paper font-body">
        
            {showSplash ? (
                <SplashScreen onDone={() => setShowSplash(false)} />
            ) : (
                <>
                    <StepHeader
                        stage={stage}
                        onHome={handleRestart}
                    />

                    <main className="px-6 py-14 min-h-[80vh] flex items-center justify-center">
                        <AnimatePresence mode="wait">
                            
                            {/* Data source */}
                            {stage === 'source' && (
                                <motion.div 
                                    key="source" 
                                    exit={{ opacity: 0}} 
                                    className="w-full"
                                >
                                    <DataSourcePanel
                                        onStandardDatasets={handleStandardDatasets}
                                        onUploadDataset={handleUploadedDataset}
                                    />
                                </motion.div>
                            )}

                            {/* Dataset selection */}
                            {stage === 'select' && (
                                <motion.div 
                                    key="select" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    {datasetsLoading ? (
                                        <LoadingBar
                                            progress={0}
                                            label="Fetching datasets"
                                            sublabel='Retrieving available datasets from the server'
                                        />
                                    ) : datasetsError ? (
                                        <ErrorBlock
                                            message={datasetsError}
                                            onBack={() => navigate('source')}
                                        />
                                    ) : (
                                        <DatasetSelectPanel
                                            datasets={datasets} 
                                            dataset={dataset} 
                                            onSelect={handleDatasetSelect}
                                            isLoading={datasetsLoading}
                                            connectionError={datasetsError}
                                            onRetry={loadDatasets}
                                        />
                                    )}
                                </motion.div>
                            )}

                            {/** Dataset loading */}
                            {stage === 'loading' && (
                                <motion.div 
                                    key="loading" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    <LoadingBar
                                        progress={progress}
                                        label={`Loading ${dataset.replace('_', ' ')}`}
                                        sublabel="Preparing dataset selection"
                                    />

                                    <BackButton 
                                        onClick={() => navigate('select')} 
                                        label="Back to datasets" 
                                    />
                                </motion.div>
                            )}

                            {/** Configuration */}
                            {stage === 'configure' && (
                                <motion.div 
                                    key="configure" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    <ConfigPanel
                                        datasetInfo={{ 
                                            display_name: uploadedFile
                                                ? uploadedFile.name
                                                : dataset.replace('_', ' '), 
                                            samples: '—', 
                                            features: '—' 
                                        }}
                                        config={config}
                                        setConfig={setConfig}
                                        onRun={handleRun}
                                        onBack={handleConfigBack}
                                    />
                                </motion.div>
                            )}

                            {/** Optimal K search */}
                            {stage === 'search' && (
                                <motion.div 
                                    key="search" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    {error ? (
                                        <ErrorBlock 
                                            message={error} 
                                            onBack={handleSearchBack} 
                                        />
                                    ) : result ? (
                                        <KSearchViz
                                            kResults={result.k_results}
                                            optimal={result.optimal_model}
                                            onContinue={() => navigate('fit')}
                                            onBack={handleSearchBack}
                                        />
                                    ) : (
                                        <>
                                            <LoadingBar
                                                progress={92}
                                                label="Searching for the optimal K"
                                                sublabel={`Cross-validating odd K values up to ${config.max_k}`}
                                            />
                                            <BackButton 
                                                onClick={handleSearchBack} 
                                                label="Back to parameters" 
                                            />
                                        </>
                                    )}
                                </motion.div>
                            )}

                            { /** KNN fit and prediction */}
                            {stage === 'fit' && result && (
                                <motion.div 
                                    key="fit" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    <KnnFitPredictViz
                                        datasetInfo={result.dataset}
                                        optimal={result.optimal_model}
                                        testAccuracy={result.optimal_model.test_accuracy}
                                        onContinue={() => navigate('results')}
                                        onBack={() => navigate('search')}
                                    />
                                </motion.div>
                            )}

                            {/** Results */}
                            {stage === 'results' && result && (
                                <motion.div 
                                    key="results" 
                                    exit={{ opacity: 0 }} 
                                    className="w-full"
                                >
                                    <ResultsPanel
                                        result={result}
                                        onRestart={handleRestart}
                                        onBack={() => navigate('fit')}
                                    />
                                </motion.div>
                            )}

                        </AnimatePresence>

                    </main>
                </>
            )}
        </div>
    )
}