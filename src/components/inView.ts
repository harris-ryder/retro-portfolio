// Whether the visitor has asked their system for less motion.
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Calls back each time the element comes wholly into the viewport, from
// above or below, and it is its turn. The article's videos use this to
// hold still until they are fully on screen, rather than starting as soon
// as an edge of them appears, and to carry on when they are scrolled back
// to. Returns a function that stops watching (for an effect's cleanup).
//
// In a tall window two can be wholly on screen, and only one plays at a
// time: the turn is the one nearest the middle of the window, or nearest
// the page's top or bottom once it is scrolled that far, where the first or
// last may never reach the middle. Videos for which `mine` is true (the
// rest of its own row) don't compete with it. With reduced motion on it
// never calls back: the video waits to be played by hand.
//
// The root is widened by a pixel so an element whose edge sits exactly on
// the viewport's edge still counts as whole: a fractional edge can leave
// the measured ratio a hair under one and a threshold of one unreached.
export function onEachTurn(el: Element, cb: () => void, mine: (video: HTMLVideoElement) => boolean = () => false): () => void {
  if (reducedMotion()) return () => {}
  if (typeof IntersectionObserver === 'undefined') {
    cb()
    return () => {}
  }
  const whole = (e: Element) => {
    const r = e.getBoundingClientRect()
    return r.height > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1
  }
  const middle = (e: Element) => {
    const r = e.getBoundingClientRect()
    return (r.top + r.bottom) / 2
  }
  const nearest = () => {
    if (!whole(el)) return false
    const videos = Array.from(document.querySelectorAll('video'))
    const others = videos.filter(v => v !== el && !el.contains(v) && !mine(v) && whole(v))
    if (others.length === 0) return true
    const below = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
    const line = Math.max(
      Math.min(window.innerHeight / 2, middle(videos[0]) + 2 * window.scrollY),
      middle(videos[videos.length - 1]) - 2 * below,
    )
    const by = Math.abs(middle(el) - line)
    return others.every(v => by < Math.abs(middle(v) - line))
  }
  // called back as its turn begins, not all through it, so one paused by
  // hand stays paused until it is left and come back to
  let turn = false
  const check = () => {
    const now = nearest()
    if (now && !turn) cb()
    turn = now
  }
  const rest = () => {
    window.removeEventListener('scroll', check)
    window.removeEventListener('resize', check)
  }
  const io = new IntersectionObserver(
    entries => {
      rest()
      if (!entries[entries.length - 1].isIntersecting) {
        turn = false
        return
      }
      window.addEventListener('scroll', check, { passive: true })
      window.addEventListener('resize', check)
      check()
    },
    { threshold: 1, rootMargin: '1px' },
  )
  io.observe(el)
  return () => {
    rest()
    io.disconnect()
  }
}
