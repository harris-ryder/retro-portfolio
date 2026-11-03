import React from 'react'
import { BarGroups, type BarGroup } from './Bars'

/** Widgets handed from one agent to another, a row of version chips each:
 *  muted for the legacy agent's versions, dashed for the one it left broken,
 *  dark for the new agent's, and a tag at the end of a row it healed,
 *  pushed to the right edge or wrapped with the chips. The key
 *  sits above the rows; bar groups can follow them. Drawn with Turn's frame
 *  and type (see .turn in globals.css). */

export interface VersionRow {
  name: string
  legacy: number
  next: number
  healed: boolean
}

function Chip({ kind, children }: { kind: 'legacy' | 'broken' | 'new'; children: React.ReactNode }) {
  return <span className={`mp-file vs-${kind}`} data-picked={kind === 'new' || undefined}>{children}</span>
}

export function Versions({ name, rows, groups = [], label }: { name: string; rows: VersionRow[]; groups?: BarGroup[]; label: string }) {
  return (
    <div className="turn" role="img" aria-label={label}>
      <div className="turn-head"><span className="turn-name">{name}</span></div>
      <div className="vs-keys">
        <span><Chip kind="legacy">v</Chip>Legacy agent</span>
        <span><Chip kind="broken">v</Chip>Left broken</span>
        <span><Chip kind="new">v</Chip>New agent</span>
      </div>
      <div className="vs-rows">
        {rows.map(row => (
          <React.Fragment key={row.name}>
            <div className="vs-name">{row.name}</div>
            <div className="vs-chips">
              {Array.from({ length: row.legacy + row.next }, (_, i) => {
                const kind = i >= row.legacy ? 'new' : row.healed && i === row.legacy - 1 ? 'broken' : 'legacy'
                return <Chip key={i} kind={kind}>v{i + 1}</Chip>
              })}
              {row.healed && <span className="turn-tag">Healed</span>}
            </div>
          </React.Fragment>
        ))}
      </div>
      <BarGroups groups={groups} />
    </div>
  )
}
