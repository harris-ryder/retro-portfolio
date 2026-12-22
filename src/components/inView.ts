// Calls back once, the first time the element is wholly inside the
// viewport, then stops watching. Returns a function that stops watching
// early (for an effect's cleanup). The article's videos use this to hold
// their first frame until they are fully on screen, rather than starting
// as soon as an edge of them appears.
//
// The root is widened by a pixel so an element whose edge sits exactly on
// the viewport's edge still counts as whole: a fractional edge can leave
// the measured ratio a hair under one and a threshold of one unreached.
export function onceFullyInView(el: Element, cb: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb()
    return () => {}
  }
  const io = new IntersectionObserver(
    entries => {
      if (!entries.some(e => e.isIntersecting)) return
      io.disconnect()
      cb()
    },
    { threshold: 1, rootMargin: '1px' },
  )
  io.observe(el)
  return () => io.disconnect()
}

// Whether the visitor has asked their system for less motion.
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// The same for a video about to start by itself, except that it gives way
// to one that is already playing and still wholly on screen: in a tall
// window two can be, and starting the second would stop the first. It then
// starts once the page has moved and the other is partly off, if it is
// still on screen itself. Videos for which `mine` is true (the rest of its
// own row) don't hold it up. With reduced motion on it never calls back: the
// video holds its first frame until it is played by hand.
export function onceItsTurn(el: Element, cb: () => void, mine: (video: HTMLVideoElement) => boolean = () => false): () => void {
  if (reducedMotion()) return () => {}
  const whole = (e: Element) => {
    const r = e.getBoundingClientRect()
    return r.height > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1
  }
  const busy = () => Array.from(document.querySelectorAll('video')).some(v => v !== el && !el.contains(v) && !mine(v) && !v.paused && whole(v))
  let stop = () => {}
  const watch = () => {
    stop = onceFullyInView(el, () => {
      if (!busy()) return cb()
      const again = () => {
        if (busy()) return
        stop()
        watch()
      }
      window.addEventListener('scroll', again, { passive: true })
      window.addEventListener('resize', again)
      stop = () => {
        window.removeEventListener('scroll', again)
        window.removeEventListener('resize', again)
      }
    })
  }
  watch()
  return () => stop()
}
