import React from 'react'
import { Img } from '@/components/Img'

/** Widget renders in a grid of two columns, straight on the page with no
 *  frame, border or shadow around the widget's own rounded shape, each named
 *  under it (see .widget-grid in globals.css). */

export interface GridWidget {
  src: string
  name: string
  alt: string
}

export function WidgetGrid({ widgets }: { widgets: GridWidget[] }) {
  return (
    <div className="widget-grid">
      {widgets.map(widget => (
        <figure key={widget.src} className="media-cell">
          <Img src={widget.src} alt={widget.alt} width={720} height={720} />
          <figcaption>{widget.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}
