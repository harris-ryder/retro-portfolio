import React from 'react'
import { Head } from './Servers'

/** Pipelines, one box each, read left to right: the box's name and lines, then
 *  its steps as chips joined by hairlines. Dark for a step that runs, muted
 *  for one that is only context, faint for one never reached; a dashed link
 *  marks where the run stops. A step marked `away` runs on another worker: it
 *  drops onto a second lane under the last step, joined by an arrow, with that
 *  worker's name under it and the first worker's name over the first lane.
 *  On a narrow column the chips wrap, each carrying its link with it. Drawn
 *  with Turn's frame, type and hairlines (see .turn in globals.css). */

export interface FlowStep {
  name: string
  what?: string
  tone?: 'dark' | 'muted' | 'faint'
  /** the link into this step is cut: the run never gets here */
  cut?: boolean
  /** the step runs on the row's second worker, after the rest */
  away?: boolean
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
    <div className={`mp-file fl-step ${tone === 'muted' ? 'mp-rules' : ''}`} data-picked={tone === 'dark' || undefined}>
      <div>{step.name}</div>
      {step.what && <div className="fl-what">{step.what}</div>}
    </div>
  )
}

export function Flow({ rows, label }: { rows: FlowRow[]; label: string }) {
  return (
    <div className="turn" role="img" aria-label={label}>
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
            {away && row.workers && <div className="turn-line fl-worker">{row.workers[0]}</div>}
            <div className={away ? 'fl-steps fl-lanes' : 'fl-steps'}>
              {here.map((step, i) => (
                <div key={i} className="fl-item">
                  {i > 0 && <div className={step.cut ? 'fl-link fl-cut' : 'fl-link'} />}
                  <div className="fl-chip">
                    <Chip step={step} />
                    {away && i === here.length - 1 && (
                      <div className="fl-away">
                        <div className="fl-drop"><Head className="fl-drop-head" /></div>
                        <Chip step={away} />
                        {row.workers && <div className="turn-line">{row.workers[1]}</div>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
