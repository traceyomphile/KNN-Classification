import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, Database, Pencil, Target, TrendingUp } from 'lucide-react'

import CollapsibleSection from '../components/common/CollapsibleSection'
import DashboardShell from '../components/dashboard/DashboardShell'
import type { DashboardView } from '../components/dashboard/DashboardShell'
import DashboardHero from '../components/dashboard/DashboardHero'
import SummaryCards from '../components/dashboard/SummaryCards'
import ModelConfiguration from '../components/dashboard/ModelConfiguration'
import AccuracyChart from '../components/dashboard/AccuracyChart'
import AnalysisResults from '../components/dashboard/AnalysisResults'
import FeatureExplorer from '../components/dashboard/FeatureExplorer'
import KNNLab from '../components/dashboard/KNNLab'
import ClassificationLab from '../components/dashboard/ClassificationLab'
import DatasetCatalogue from '../components/dashboard/DatasetCatalogue'

import { useAnalysis } from '../hooks/useAnalysis'
import { useDatasets } from '../hooks/useDatasets'
import { analysisService } from '../services/analysisService'

import type { DatasetName, RunConfig, ExplorationResponse } from '../types'

function CompactAccuracyChart({ chart }: { chart: ReactNode }) {
  return (
    <CollapsibleSection 
      className="cs-accuracy" 
      title={
        <span className="cs-chart-title">
          <TrendingUp size={18}/> K value vs accuracy
        </span>
      } 
      description="Expand to compare evaluated K values" 
      unmountWhenClosed>{chart}
    </CollapsibleSection>
  )
}

export default function AnalysisPage() {

  const {
    result,
    error,
    isLoading,
    execute,
    reset
  } = useAnalysis(analysisService)

  const {
    datasets,
    isLoading: fetching,
    error: datasetError,
    loadDatasets
  } = useDatasets()

  const [view, setView] = useState<DashboardView>('dashboard')
  const [dataset, setDataset] = useState<DatasetName>('iris')
  const [file, setFile] = useState<File | null>(null)
  const [uploads, setUploads] = useState<File[]>([])
  const [config, setConfig] = useState<RunConfig>({
    train_ratio: 0.8,
    max_k: 25
  })
  const [analysisRevision, setAnalysisRevision] = useState(0)
  const [sampleIndex, setSampleIndex] = useState(0)
  const [guess, setGuess] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const pendingRun = useRef<{ previous: typeof result} | null>(null)

  function chooseSample(index: number) {
    setSampleIndex(index)
    setGuess(null)
    setRevealed(false)
  }

  function submitPrediction() {
    const exploration = (result as ExplorationResponse | null)?.feature_exploration
    const sample = exploration?.samples[sampleIndex]
    if (!result || !sample || guess === null || !Number.isInteger(guess) ||
        guess < 0 || guess >= result.dataset.classes.length ||
        !result.visualisation.test_cases.some(test => test.id === sample.id)) return
    setRevealed(true)
  }

  useEffect(() => { void loadDatasets() }, [loadDatasets])

  useEffect(() => {
    if (!pendingRun.current || isLoading) return
    if (error) {
      pendingRun.current = null
      return 
    }

    if (result && result !== pendingRun.current.previous) {
      pendingRun.current = null
      setAnalysisRevision(revision => revision + 1)
      setView('analysis')
      window.scrollTo(0, 0)
    }
  }, [result, isLoading, error])

  function navigate(next: DashboardView) {
    setView(next)
    window.scrollTo(0, 0)
  }

  function selectDataset(name: DatasetName) {
    if (isLoading || (!file && name === dataset)) return
    pendingRun.current = null
    reset()
    setDataset(name)
    setFile(null)
  }

  function selectFile(next: File | null) {
    if (isLoading || next === file) return

    if (next) {
      setUploads(old =>
        old.includes(next)
          ? old
          : [...old, next]
      )
    }
    
    pendingRun.current = null
    reset()
    setFile(next)
  }

  function removeFile(target: File) {
    if (isLoading) return

    setUploads(old => old.filter(item => item !== target))
    if (file === target) {
      pendingRun.current = null 
      reset();
      setFile(null);
    }
  }

  function run() {
    if (isLoading) return
    chooseSample(0)
    pendingRun.current = { previous: result}
    void execute(
      file
        ? { kind: 'uploaded', file }
        : { kind: 'standard', dataset },
      config
    )
  }

  const info = result?.dataset ?? (
    file
      ? undefined
      : datasets.find(d => d.name === dataset)
  )

  const configuration = (
    <ModelConfiguration
      datasets={datasets}
      uploads={uploads}
      dataset={dataset}
      file={file}
      config={config}
      loading={isLoading}
      fetching={fetching}
      error={datasetError}
      onRetry={() => void loadDatasets()}
      onDataset={selectDataset}
      onFile={selectFile}
      onConfig={next => { 
        if (isLoading) return
        pendingRun.current = null
        reset(); 
        setConfig(next) 
      }}
      onRun={run}
    />
  )

  const chart = (
    <AccuracyChart
      result={result}
      loading={isLoading}
    />
  )

  const results = (
    <AnalysisResults
      result={result}
    />
  )

  const status = <>
    {error && 
      <div className='dashboard-error' role='alert'>
        Analysis failed: {error}
      </div>
    }

    {isLoading && 
      <div className='run-status' role='status'>
        <Activity size={18} />
        Analysis in progress.
        Results will appear when the server response.
      </div>
    }
  </>

  return (
    <DashboardShell
      view={view}
      onNavigate={navigate}
      connected={datasets.length > 0 && !datasetError}
      loading={fetching}
    >

      {/* Dashboard banner */}
      {view === 'dashboard' && <>
        <DashboardHero />

        <SummaryCards 
          dataset={info}
          result={result}
        />
        {status}
        <div className='dashboard-middle'>
          {configuration}
        </div>
      </>}
      
      {view === 'datasets' && 
        <div className='standalone-view'>
          <h1>Datasets</h1>

          <DatasetCatalogue
            datasets={datasets}
            uploads={uploads}
            dataset={dataset}
            file={file}
            loading={isLoading}
            fetching={fetching}
            error={datasetError}
            onRetry={() => void loadDatasets()}
            onDataset={selectDataset}
            onFile={selectFile}
            onRemove={removeFile}
          />
        </div>
      }

      {view === 'analysis' && 
        <div className='standalone-view analysis-view'>
          <h1>Analysis</h1>
          {status}
          {result && 
            <p className='table-caption'>
              {result.dataset.display_name} • Optimal K = {result.optimal_model.k}
            </p>
          }
          <CompactAccuracyChart
            key={analysisRevision}
            chart={chart}
          />
          {!isLoading &&
            <FeatureExplorer
              key={analysisRevision}
              result={result}
              onResults={() => navigate('results')}
              onLab={() => navigate('lab')}
              sampleIndex={sampleIndex}
              guess={guess}
              revealed={revealed}
              onSample={chooseSample}
              onGuess={setGuess}
              onReveal={submitPrediction}
            />
          }
        </div>
      }

      {view === 'lab' &&
        <div className='standalone-view lab-view'>
          <h1>KNN Lab</h1>
          {status}
          {!isLoading &&
            <KNNLab
              key={analysisRevision}
              result={result as ExplorationResponse | null}
              sampleIndex={sampleIndex}
              onSample={chooseSample}
              guess={guess}
              onGuess={setGuess}
              revealed={revealed}
              onReveal={submitPrediction}
              onAnalysis={() => navigate('analysis')}
              onResults={() => navigate('results')}
            />
          }
        </div>
      }

      {view === 'classification' &&
        <div className='standalone-view lab-view'>
          <h1>Classification Lab</h1>
          {status}
          {!isLoading &&
            <ClassificationLab
              key={analysisRevision}
              result={result as ExplorationResponse | null}
              onDashboard={() => navigate('dashboard')}
            />
          }
        </div>
      }

      {view === 'results' && 
        <div className='standalone-view results-view'>
          <h1>Results</h1>
          {status}
          
          {result && 
            <div 
              className='dashboard-stats results-summary'
              style={{ 
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' 
              }}
            >
              <div
                className='dashboard-card stat-card'
                style={{ flexWrap: 'wrap'}}
              >
                <div className='stat-icon'>
                  <Database size={25} />
                </div>

                <div style={{
                  flex: '1 1 120px',
                  minWidth: 0,
                  overflowWrap: 'anywhere'
                }}
                >
                  <span>Analysed dataset</span>
                  <strong>{result.dataset.display_name}</strong>
                  <small>Dataset used for this analysis</small>
                </div>

                <button
                  type='button'
                  onClick={() => navigate('dashboard')}
                  aria-label="Edit analysed dataset"
                  style={{
                    display: 'inline-fex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    border: '1px solid currentColor',
                    borderRadius: 8,
                    background: 'transparent',
                    color: 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  <Pencil size={15} /> Edit
                </button>
              </div>

              <div className='dashboard-card stat-card'>
                <div className='stat-icon'>
                  <Target size={25} />
                </div>

                <div>
                  <span>Optimal K</span>
                  <strong>{result.optimal_model.k}</strong>
                  <small>Test accuracy: {(result.optimal_model.test_accuracy * 100).toFixed(2)}%</small>
                </div>
              </div>
            </div>  
          }
          {results}
        </div>
      }
    </DashboardShell>
  )
}