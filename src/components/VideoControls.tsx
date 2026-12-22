'use client'

import { useEffect, useRef, useState } from 'react'
import { useVideoLead } from '@/components/VideoTogether'

// how long a tap shows the controls, on a screen with no pointer to hover
const TAP = 1200

// Play / pause over the whole of a video: pointing at it blurs the clip
// behind a pale layer, with the icon in the middle and the clip's progress
// under it as a bar in two parts, what has played and what is left. A
// click anywhere plays or pauses. It listens to the video for its state,
// so it is right however the video is paused. In a row that plays as one
// it drives, and shows, the video the others follow. See .video-controls
// in globals.css. The icons are from the design system's Figma file.
export function VideoControls({ video }: { video: React.RefObject<HTMLVideoElement | null> }) {
  const lead = useVideoLead()
  const [playing, setPlaying] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const shown = pointed || focused || tapped
  const bar = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    const v = lead ?? video.current
    if (!v) return
    let raf = 0
    // set straight on the bar: it moves every frame while playing, which
    // timeupdate is too coarse for. Only while the controls show, as each
    // move is a layout
    const read = () => bar.current?.style.setProperty('--played', String(v.duration ? v.currentTime / v.duration : 0))
    const tick = () => {
      read()
      raf = requestAnimationFrame(tick)
    }
    const update = () => {
      cancelAnimationFrame(raf)
      setPlaying(!v.paused)
      if (shown && !v.paused) tick()
      else read()
    }
    const events = ['play', 'pause', 'seeked', 'loadedmetadata']
    events.forEach(e => v.addEventListener(e, update))
    update()
    return () => {
      cancelAnimationFrame(raf)
      events.forEach(e => v.removeEventListener(e, update))
    }
  }, [lead, video, shown])

  const toggle = () => {
    const v = lead ?? video.current
    if (!v) return
    if (v.paused) void v.play().catch(() => {})
    else v.pause()
    setTapped(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTapped(false), TAP)
  }

  return (
    <button
      type="button"
      className="video-controls"
      data-tapped={tapped}
      onClick={toggle}
      onPointerEnter={() => setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={e => setFocused(e.currentTarget.matches(':focus-visible'))}
      onKeyDown={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      aria-label={playing ? 'Pause video' : 'Play video'}
    >
      {/* both kept loaded, so the swap doesn't blink */}
      <span className="video-controls-icons">
        <img className="video-controls-icon" src="/images/icons/play.svg" alt="" width={15.5686} height={18} data-on={!playing} draggable={false} />
        <img className="video-controls-icon" src="/images/icons/pause.svg" alt="" width={24} height={24} data-on={playing} draggable={false} />
      </span>
      <span ref={bar} className="video-controls-bar" />
    </button>
  )
}
