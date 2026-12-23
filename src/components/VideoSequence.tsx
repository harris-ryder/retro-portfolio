'use client'

import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react'
import { onEachTurn } from '@/components/inView'

// The videos in one row play in turn: the first starts once it is fully
// on screen, holds its last frame when it ends, then the next plays, and
// so on round the row. Only one plays at a time, so playing one by hand
// pauses the rest, and the round carries on from whichever ends. A row
// with a single video simply starts it again.
export type Sequence = { register: (video: HTMLVideoElement) => () => void }

// A Video inside a provider of this context neither autoplays nor loops:
// the provider decides what plays (see also Flip, which shows one of a
// labelled pair at a time).
export const SequenceContext = createContext<Sequence | null>(null)

export const useVideoSequence = () => useContext(SequenceContext)

export function VideoSequence({ children }: { children: ReactNode }) {
  const videos = useRef<HTMLVideoElement[]>([])
  const watched = useRef(false)
  // the one the round has reached
  const current = useRef<HTMLVideoElement | null>(null)

  const value = useMemo<Sequence>(() => ({
    register(video) {
      videos.current = [...videos.current, video].sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      )
      const onEnded = () => {
        const list = videos.current
        const next = list[(list.indexOf(video) + 1) % list.length]
        if (!next) return
        next.currentTime = 0
        void next.play().catch(() => {})
      }
      const onPlay = () => {
        current.current = video
        for (const other of videos.current) if (other !== video && !other.paused) other.pause()
      }
      video.addEventListener('ended', onEnded)
      video.addEventListener('play', onPlay)
      // the first to register (document order) stands for the row: once it
      // is fully on screen the round opens, and each time it comes back
      // the round carries on from the video it had reached
      let stop: (() => void) | undefined
      if (!watched.current) {
        watched.current = true
        stop = onEachTurn(video, () => {
          if (videos.current.some(v => !v.paused)) return
          void (current.current ?? video).play().catch(() => {})
        }, v => videos.current.includes(v))
      }
      return () => {
        video.removeEventListener('ended', onEnded)
        video.removeEventListener('play', onPlay)
        videos.current = videos.current.filter(v => v !== video)
        if (current.current === video) current.current = null
        if (stop) {
          stop()
          watched.current = false
        }
      }
    },
  }), [])

  return <SequenceContext.Provider value={value}>{children}</SequenceContext.Provider>
}
