import React from 'react'
import { Live } from './Live'
import { Head } from './Servers'

/** Pipelines, one box each, read left to right: the box's name and lines, then
 *  its steps as chips joined by hairlines. Dark for a step that runs, muted
 *  for one that is only context, faint for one never reached; a dashed link
 *  marks where the run stops. A step marked `away` runs on another worker: the
 *  steps then sit in two named lanes on one grid, and the away step carries
 *  the timeline on one column past the last, on the lower lane, reached by an
 *  arrow that drops from that last step and turns right. On a narrow column
 *  the chips wrap, each carrying its link with it, and the lanes become two
 *  wrapped runs under their names. Drawn with Turn's frame, type and
 *  hairlines (see .turn in globals.css). Played by Live: every row runs at
 *  once, each step for its `beat`, so two rows race. */

export interface FlowStep {
  name: string
  what?: string
  tone?: 'dark' | 'muted' | 'faint'
  /** the link into this step is cut: the run never gets here */
  cut?: boolean
  /** the step runs on the row's second worker, after the rest */
  away?: boolean
  /** how long the step takes when played, in beats of 0.8 s (1 if unset) */
  beat?: number
}

export interface FlowRow {
  name: string
  tag?: string
  lines?: string[]
  /** the two workers' names, when a step is away */
  workers?: [string, string]
  steps: FlowStep[]
}

function Chip({ step }: { step: FlowStep }) {
  const tone = step.tone ?? 'dark'
  return (
    <div className={`mp-file fl-step ${tone === 'muted' ? 'mp-rules' : ''}`} data-picked={tone === 'dark' || undefined} data-beat={step.beat}>
      <div>{step.name}</div>
      {step.what && <div className="fl-what">{step.what}</div>}
    </div>
  )
}

// two lanes on a grid: chips in odd columns, links in even ones, the away
// step one column past the last, and the drop in the last step's column
function Lanes({ here, away, workers }: { here: FlowStep[]; away: FlowStep; workers: [string, string] }) {
  const last = 2 * here.length - 1
  const at = (column: number | string, row: number) => ({ gridColumn: column, gridRow: row })
  return (
    <div className="fl-lanes" style={{ gridTemplateColumns: `repeat(${last + 2}, auto)` }}>
      <div className="turn-line fl-lane-name" style={at('1 / -1', 1)}>{workers[0]}</div>
      {here.map((step, i) => (
        <div key={i} className="fl-item">
          {i > 0 && <div className="fl-link" style={at(2 * i, 2)} />}
          <div className="fl-cell" style={at(2 * i + 1, 2)}><Chip step={step} /></div>
        </div>
      ))}
      <div className="turn-line fl-lane-name fl-lane-low" style={at(`1 / ${last}`, 3)}>{workers[1]}</div>
      <div className="fl-drop" style={at(last, 3)} />
      <div className="fl-turn" style={at(last, 4)} />
      <div className="fl-item">
        <div className="fl-link fl-link-in" style={at(last + 1, 4)}><Head className="fl-head" /></div>
        <div className="fl-cell" style={at(last + 2, 4)}><Chip step={away} /></div>
      </div>
    </div>
  )
}

export function Flow({ rows, label }: { rows: FlowRow[]; label: string }) {
  return (
    <Live kind="flow" className="turn" label={label}>
      {rows.map(row => {
        const here = row.steps.filter(step => !step.away)
        const away = row.steps.find(step => step.away)
        return (
          <div key={row.name} className="turn-box fl-row">
            <div className="turn-head">
              <span className="turn-name">{row.name}</span>
              {row.tag && <span className="turn-tag">{row.tag}</span>}
            </div>
            {row.lines?.map(line => <div key={line} className="turn-line">{line}</div>)}
            {away && row.workers ? <Lanes here={here} away={away} workers={row.workers} /> : (
              <div className="fl-steps">
                {row.steps.map((step, i) => (
                  <div key={i} className="fl-item">
                    {i > 0 && <div className={step.cut ? 'fl-link fl-cut' : 'fl-link'} />}
                    <Chip step={step} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </Live>
  )
}
