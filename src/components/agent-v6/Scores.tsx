import React from 'react'

/** A small results table: a column of names, a column per measure, ruled
 *  rows, the row the chapter is about in body grey and the rest muted. Drawn
 *  with Turn's frame and type (see .turn in globals.css); on a narrow column
 *  each name takes a line of its own above its figures. */

export function Scores({ columns, rows, label }: {
  columns: string[]
  rows: { name: string; cells: string[]; focus?: boolean }[]
  label: string
}) {
  return (
    <div className="turn" role="img" aria-label={label}>
      <div className="sc-table" style={{ '--sc-cols': columns.length } as React.CSSProperties}>
        <div className="sc-head sc-corner" />
        {columns.map(c => <div key={c} className="sc-head sc-num">{c}</div>)}
        {rows.map(row => (
          <React.Fragment key={row.name}>
            <div className={`sc-cell sc-name ${row.focus ? 'sc-focus' : ''}`}>{row.name}</div>
            {row.cells.map((cell, i) => <div key={i} className={`sc-cell sc-num ${row.focus ? 'sc-focus' : ''}`}>{cell}</div>)}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
