import React from 'react'

/** Pipelines, one box each, read left to right: the box's name and lines, then
 *  its steps as chips joined by hairlines. Dark for a step that runs, muted
 *  for one that is only context, faint for one never reached; a dashed link
 *  marks where the run stops. On a narrow column the chips wrap, each carrying
 *  its link with it. Drawn with Turn's frame, type and hairlines (see .turn
 *  in globals.css). */

export interface FlowStep {
  name: string
  what?: string
  tone?: 'dark' | 'muted' | 'faint'
  /** the link into this step is cut: the run never gets here */
  cut?: boolean
}

export interface FlowRow {
  name: string
  tag?: string
  lines?: string[]
  steps: FlowStep[]
}

export function Flow({ rows, label }: { rows: FlowRow[]; label: string }) {
  return (
    <div className="turn" role="img" aria-label={label}>
      {rows.map(row => (
        <div key={row.name} className="turn-box fl-row">
          <div className="turn-head">
            <span className="turn-name">{row.name}</span>
            {row.tag && <span className="turn-tag">{row.tag}</span>}
          </div>
          {row.lines?.map(line => <div key={line} className="turn-line">{line}</div>)}
          <div className="fl-steps">
            {row.steps.map((step, i) => {
              const tone = step.tone ?? 'dark'
              return (
                <div key={i} className="fl-item">
                  {i > 0 && <div className={step.cut ? 'fl-link fl-cut' : 'fl-link'} />}
                  <div className={`mp-file fl-step ${tone === 'muted' ? 'mp-rules' : ''}`} data-picked={tone === 'dark' || undefined}>
                    <div>{step.name}</div>
                    {step.what && <div className="fl-what">{step.what}</div>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
