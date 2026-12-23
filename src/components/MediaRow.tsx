import React from 'react'
import { VideoSequence } from '@/components/VideoSequence'
import { VideoTogether } from '@/components/VideoTogether'
import { Flip } from '@/components/Flip'
import type { Frame } from '@/components/Video'

type Props = {
  children: React.ReactNode
  // a label per child, e.g. ['Before', 'After']: the children are then
  // shown one at a time in one slot, flipping between them (see Flip)
  labels?: string[]
  // a caption per child, with the pair kept side by side: beside a phone,
  // level with its status bar, where there's room, else above it
  captions?: string[]
  // narrow screens: stack the pair instead of squeezing it side by side
  stack?: boolean
  // the row's videos play at the same time, as one, rather than in turn (see VideoTogether)
  together?: boolean
  // white assets, which would melt into the page, in the phones' bento box
  boxed?: boolean
}

// Side-by-side media. Each child (Img/Video) sits in its own cell, which
// carries the child's aspect ratio as --ar so CSS can size a pair to one
// shared height. The row's videos play in turn (see VideoSequence), or as
// one when `together`. A labelled pair is a Before / After instead: one
// slot that flips.
export function MediaRow({ children, labels, captions, stack, together, boxed }: Props) {
  if (labels) return <Flip labels={labels}>{children}</Flip>
  const cells = React.Children.map(children, (child, i) => {
    const props = React.isValidElement<{ width?: number; height?: number; frame?: Frame }>(child) ? child.props : {}
    // a framed video takes its render's shape (see Video)
    const box = props.frame ?? props
    const ar = box.width && box.height ? box.width / box.height : undefined
    return (
      <figure className="media-cell" style={ar ? ({ '--ar': ar } as React.CSSProperties) : undefined}>
        {!together && captions?.[i] && <figcaption>{captions[i]}</figcaption>}
        {child}
      </figure>
    )
  })
  const rowClass = `media-row${stack ? ' media-row--stack' : ''}${boxed ? ' media-row--boxed' : ''}`
  // together: the captions lead the row in one of their own
  if (together) return (
    <div className="media-together">
      {captions && (
        <div className="media-captions">
          {captions.map((c, i) => <div key={i} className="media-caption">{c}</div>)}
        </div>
      )}
      <VideoTogether>
        <div className={rowClass}>{cells}</div>
      </VideoTogether>
    </div>
  )
  return (
    <div className={rowClass}>
      <VideoSequence>{cells}</VideoSequence>
    </div>
  )
}
