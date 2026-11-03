import React from 'react'

/** Every widget version from a production sweep as one square in a grid, 24
 *  to a row: light grey for one that rendered, dark for one stuck on the
 *  host's spinner, outlined for one that drew nothing. The key sits under the
 *  title, above the grid. Drawn with Turn's frame and type (see .turn in
 *  globals.css); the squares shrink with the column. */

export function Sweep({ name, tag, line, total, stuck, blank, label }: {
  name: string
  tag: string
  line: string
  total: number
  stuck: number[]
  blank: number[]
  label: string
}) {
  const kind = (i: number) => (stuck.includes(i) ? 'stuck' : blank.includes(i) ? 'blank' : 'ok')
  return (
    <div className="turn" role="img" aria-label={label}>
      <div className="turn-head">
        <span className="turn-name">{name}</span>
        <span className="turn-tag">{tag}</span>
      </div>
      <div className="turn-line">{line}</div>
      <div className="sw-keys">
        <span><i className="sw-cell sw-ok" />Rendered</span>
        <span><i className="sw-cell sw-stuck" />Stuck on the spinner</span>
        <span><i className="sw-cell sw-blank" />Drew nothing</span>
      </div>
      <div className="sw-grid">
        {Array.from({ length: total }, (_, i) => <i key={i} className={`sw-cell sw-${kind(i)}`} />)}
      </div>
    </div>
  )
}
