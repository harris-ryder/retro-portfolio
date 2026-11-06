'use client'

import React, { useEffect, useRef } from 'react'
import { play, type Kind, type Player } from './play'

/** The frame a diagram is drawn in, played as the process it shows while
 *  it is on screen (see play.ts). The drawing itself is plain HTML from
 *  the server, complete on its own: with reduced motion on, or without
 *  JavaScript, it simply stands still. Rebuilt from fresh measurements
 *  whenever the frame changes size. */

export function Live({ kind, className, label, run, children }: {
  kind: Kind
  className: string
  label: string
  /** the order items run in, for a Turn */
  run?: string
  children: React.ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    const over = layer.current
    if (!el || !over) return
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let player: Player | null = null
    let visible = false
    let size = ''
    const start = () => {
      player?.stop()
      size = `${el.clientWidth}x${el.clientHeight}`
      player = play(el, over, kind)
    }
    const stop = () => { player?.stop(); player = null }

    const io = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting)
      if (visible) start()
      else stop()
    }, { threshold: 0.2 })
    io.observe(el)

    let frame = 0
    const ro = new ResizeObserver(() => {
      if (!visible || size === `${el.clientWidth}x${el.clientHeight}`) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(start)
    })
    ro.observe(el)

    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(frame); stop() }
  }, [kind])

  return (
    <div ref={root} className={className} role="img" aria-label={label} data-run={run}>
      {children}
      <div ref={layer} className="live-layer" aria-hidden />
    </div>
  )
}
