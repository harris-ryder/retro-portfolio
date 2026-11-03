import React from 'react'

/** Measures as horizontal bars, in titled groups: a name (and a grey detail
 *  under it), a bar in proportion and the figure at the column's end. Dark for
 *  what the chapter is about, light for what it is set against. Each group is
 *  scaled to its own longest bar unless `shared`, when every group is scaled
 *  to the longest of all. Drawn with Turn's frame and type (see .turn in
 *  globals.css); on a narrow column a name sits above its bar. */

export interface Bar {
  name: string
  detail?: string
  value: number
  shown: string
  tone?: 'dark' | 'light'
}

export interface BarGroup {
  name: string
  tag?: string
  line?: string
  bars: Bar[]
}

export function BarGroups({ groups, shared }: { groups: BarGroup[]; shared?: boolean }) {
  const all = Math.max(...groups.flatMap(g => g.bars.map(b => b.value)))
  return (
    <div className="bars-groups">
      {groups.map(group => {
        const max = shared ? all : Math.max(...group.bars.map(b => b.value))
        return (
          <div key={group.name} className="bars-group">
            <div className="turn-head">
              <span className="turn-name">{group.name}</span>
              {group.tag && <span className="turn-tag">{group.tag}</span>}
            </div>
            {group.line && <div className="turn-line">{group.line}</div>}
            <div className="bars">
              {group.bars.map(bar => (
                <React.Fragment key={bar.name}>
                  <div className="bars-label">
                    <div>{bar.name}</div>
                    {bar.detail && <div className="turn-line">{bar.detail}</div>}
                  </div>
                  <div className="bars-track">
                    <div className={`bars-fill bars-${bar.tone ?? 'dark'}`} style={{ width: `${(bar.value / max) * 100}%` }} />
                  </div>
                  <div className="bars-value">{bar.shown}</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Bars({ groups, shared, label }: { groups: BarGroup[]; shared?: boolean; label: string }) {
  return (
    <div className="turn" role="img" aria-label={label}>
      <BarGroups groups={groups} shared={shared} />
    </div>
  )
}
