import React from 'react'
import { Live } from './Live'

/** One turn of an agent as a column of boxes joined by hairlines. A step that
 *  holds tools is the model's own box: its header hatched, the tools under it
 *  in a ruled grid (with a line each) or as chips (names only). The `tools`
 *  prop hangs a grid off the last step. A tag (a small grey chip) marks a box
 *  or tool that is a model call of its own. Plain HTML, so the rules and text
 *  line up on any width and wrap rather than overflow. Played by Live: the
 *  run comes down the column, then round the tools or chips in `run` order. */

export interface TurnBox {
  name: string
  tag?: string
  lines: string[]
  /** tool names, shown as chips under the hatched header */
  chips?: string[]
  /** a line under the chips */
  note?: string
}

function Box({ box, className }: { box: TurnBox; className: string }) {
  return (
    <div className={className}>
      <div className="turn-head">
        <span className="turn-name">{box.name}</span>
        {box.tag && <span className="turn-tag">{box.tag}</span>}
      </div>
      {box.lines.map(line => <div key={line} className="turn-line">{line}</div>)}
    </div>
  )
}

export function Turn({ steps, tools = [], run, label }: {
  steps: TurnBox[]
  tools?: TurnBox[]
  /** the order the last step's tools or chips run in, by index, when played */
  run?: number[]
  label: string
}) {
  return (
    <Live kind="turn" className="turn" label={label} run={run?.join(',')}>
      {steps.map((step, i) => {
        const grid = i === steps.length - 1 ? tools : []
        return (
          <React.Fragment key={step.name}>
            {i > 0 && <div className="turn-link" />}
            {!grid.length && !step.chips ? (
              <Box box={step} className="turn-box" />
            ) : (
              <div className="turn-box">
                <Box box={step} className="turn-main" />
                {step.chips && (
                  <div className="mp-section">
                    <div className="mp-files">
                      {step.chips.map(chip => <span key={chip} className="mp-file" data-picked>{chip}</span>)}
                    </div>
                    {step.note && <div className="turn-line turn-note">{step.note}</div>}
                  </div>
                )}
                {grid.length > 0 && (
                  <div className="turn-tools">
                    {grid.map(tool => <Box key={tool.name} box={tool} className="turn-tool" />)}
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        )
      })}
    </Live>
  )
}
