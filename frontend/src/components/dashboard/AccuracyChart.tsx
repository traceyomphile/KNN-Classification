/**
 * Responsible for displaying actual cross-validation and test accuracy against K.
 * @traceyomphile
 */

import { TrendingUp } from 'lucide-react'

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

import type { AnalysisResponse } from '../../types'

interface Props {
  result: AnalysisResponse | null
  loading: boolean
}

export default function AccuracyChart({
  result,
  loading
}: Props) {

  return (
    <section className="dashboard-card accuracy-card">

      <h2>
        <TrendingUp size={22} />
        K value vs accuracy
      </h2>

      {result ? (
        <>
          <div className="chart-caption">

            Optimal K:
            {' '}
            <strong>{result.optimal_model.k}</strong>

            {' · Mean CV accuracy: '}

            <strong>
              {(
                result.optimal_model.mean_cv_accuracy * 100
              ).toFixed(2)}%
            </strong>

          </div>

          <div className="accuracy-chart">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={result.k_results}
                margin={{
                  top: 14,
                  right: 16,
                  left: 0,
                  bottom: 10
                }}
              >

                <CartesianGrid
                  stroke="#e4e9f3"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="k"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 1]}
                  tickFormatter={v =>
                    `${Math.round(Number(v) * 100)}%`
                  }
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  formatter={v =>
                    `${(Number(v) * 100).toFixed(2)}%`
                  }
                />

                <Legend />

                <ReferenceLine
                  x={result.optimal_model.k}
                  stroke="#8290ad"
                  strokeDasharray="4 4"
                />

                <Line
                  type="linear"
                  dataKey="cv_accuracy"
                  name="CV accuracy"
                  stroke="#4b55d9"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                />

                <Line
                  type="linear"
                  dataKey="test_accuracy"
                  name="Test accuracy"
                  stroke="#008b78"
                  strokeWidth={2}
                  dot={false}
                />

              </LineChart>
            </ResponsiveContainer>

          </div>
        </>
      ) : (
        <div className="empty-state">

          <TrendingUp size={32} />

          <strong>
            {loading
              ? 'Evaluating K values…'
              : 'Accuracy chart'}
          </strong>

          <p>
            {loading
              ? 'Waiting for the backend to return results.'
              : 'Run an analysis to compare cross-validation and test accuracy.'}
          </p>

        </div>
      )}

    </section>
  )
}