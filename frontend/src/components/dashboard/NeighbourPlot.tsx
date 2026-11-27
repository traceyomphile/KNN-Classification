

import { useState } from 'react'
import { ScatterChart } from 'lucide-react'

import type { KNNVisualisation } from '../../types'

const colors = [
  '#315fe8',
  '#009b87',
  '#a04be8',
  '#da7a15',
  '#d34578',
  '#527c9a',
  '#688d27',
  '#7552c5',
  '#9a5b38',
  '#1685a6'
]

const color = (i: number) => colors[i % colors.length]

const x = (v: number) => 35 + v * 350
const y = (v: number) => 230 - v * 200

interface Props {
  visualisation?: KNNVisualisation
  classes: string[]
}

export default function NeighbourPlot({
  visualisation,
  classes
}: Props) {

  const [selected, setSelected] = useState(0)

  const points = visualisation?.training_points ?? []
  const cases = visualisation?.test_cases ?? []

  const query = cases[
    Math.min(selected, Math.max(0, cases.length - 1))
  ]

  const neighbours = new Set(
    query?.neighbours.map(n => n.training_id)
  )

  return (
    <section className="dashboard-card neighbour-card">

      <h2>
        <ScatterChart size={21} />
        KNN visualisation
      </h2>

      {visualisation && points.length ? (
        <>

          {/* Select test sample */}

          <div className="plot-controls">

            <label htmlFor="test-case">
              Test sample
            </label>

            <select
              id="test-case"
              value={
                query
                  ? Math.min(selected, cases.length - 1)
                  : ''
              }
              onChange={e =>
                setSelected(Number(e.target.value))
              }
            >
              {cases.map((q, i) => (
                <option key={q.id} value={i}>
                  #{q.id} · {q.true_class_name}
                </option>
              ))}
            </select>

          </div>

          {/* PCA scatter plot */}

          <svg
            className="neighbour-plot"
            viewBox="0 0 410 270"
            role="img"
            aria-label="PCA projection of training points and nearest neighbours"
          >

            {[0, .25, .5, .75, 1].map(v => (
              <g key={v}>
                <path
                  d={`M${x(v)} 30 V230 M35 ${y(v)} H385`}
                  className="plot-grid"
                />

                <text
                  x={x(v)}
                  y="247"
                  textAnchor="middle"
                >
                  {v}
                </text>
              </g>
            ))}

            {/* Neighbour connections */}

            {query &&
              points
                .filter(p => neighbours.has(p.id))
                .map(p => (
                  <line
                    key={`line-${p.id}`}
                    x1={x(query.x)}
                    y1={y(query.y)}
                    x2={x(p.x)}
                    y2={y(p.y)}
                    className="neighbour-line"
                  />
                ))
            }

            {/* Training points */}

            {points.map(p => (
              <circle
                key={p.id}
                cx={x(p.x)}
                cy={y(p.y)}
                r={neighbours.has(p.id) ? 4 : 2.5}
                fill={color(p.class_index)}
                opacity={neighbours.has(p.id) ? 1 : .65}
              />
            ))}

            {/* Selected test point */}

            {query && (
              <circle
                cx={x(query.x)}
                cy={y(query.y)}
                r="7"
                fill="white"
                stroke={color(query.predicted_class_index)}
                strokeWidth="3"
              >
                <title>
                  Predicted: {query.predicted_class_name}
                </title>
              </circle>
            )}

            <text
              x="210"
              y="264"
              textAnchor="middle"
            >
              PC 1 (normalised)
            </text>

            <text
              transform="translate(13 130) rotate(-90)"
              textAnchor="middle"
            >
              PC 2
            </text>

          </svg>

          {/* Legend */}

          <div className="plot-legend">
            {classes.map((c, i) => (
              <span key={c}>
                <i style={{ backgroundColor: color(i) }} />
                {c}
              </span>
            ))}
          </div>

          {/* Prediction details */}

          {query && (
            <div className="query-result">

              <strong>
                Predicted: {query.predicted_class_name}
              </strong>

              <span>
                Actual: {query.true_class_name}
                {' · '}
                {query.correct ? 'Correct' : 'Incorrect'}
              </span>

              <span>
                {query.neighbours.length} neighbours
                {' · Votes: '}

                {query.vote_counts
                  .map((v, i) => `${classes[i] ?? i}: ${v}`)
                  .join(', ')}
              </span>

              <details>
                <summary>Neighbour distances</summary>

                <ol>
                  {query.neighbours.map(n => (
                    <li key={n.training_id}>
                      {n.class_name}
                      {' · #'}{n.training_id}
                      {' · '}{n.distance.toFixed(4)}
                    </li>
                  ))}
                </ol>
              </details>

            </div>
          )}

          <p className="table-caption">
            PCA display only (
            {(
              visualisation.projection
                .explained_variance_total * 100
            ).toFixed(1)}
            % variance). Distances and neighbours are
            calculated in the full scaled feature space.
          </p>

        </>
      ) : (
        <div className="empty-state">
          {visualisation
            ? 'No training points returned.'
            : 'Run analysis to explore real neighbours.'}
        </div>
      )}

    </section>
  )
}