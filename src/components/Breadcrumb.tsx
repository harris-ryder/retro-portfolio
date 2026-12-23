import { Fragment } from 'react'
import Link from 'next/link'

// Between two steps, the design system's arrow (from its Figma file) at 9px,
// drawn with a heavier line so it keeps the weight it has at 14px, in the
// text's own colour, with the same extra space either side. It stands on the
// baseline and is moved up half a pixel, to the middle of the capitals (an
// alignment of half a pixel is rounded away).
const Arrow = () => (
  <>
    {' '}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.33} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mx-[4px] inline size-[9px] -translate-y-[0.5px] align-baseline">
      <path d="M3 12H21M13 4L21 12L13 20" />
    </svg>
    {' '}
  </>
)

// A page's place in the site, "Harris → Work → <title>": the home page,
// the links between, and the page itself, which is plain text, all in the
// body's dark ink.
export function Breadcrumb({ title, parents = [], className }: {
  title: string
  parents?: { label: string; href: string }[]
  className?: string
}) {
  return (
    <p className={`text-body${className ? ` ${className}` : ''}`}>
      <Link href="/" className="no-underline">Harris</Link>
      {parents.map(p => (
        <Fragment key={p.href}>
          <Arrow />
          <Link href={p.href} className="no-underline">{p.label}</Link>
        </Fragment>
      ))}
      <Arrow />
      <span aria-current="page">{title}</span>
    </p>
  )
}

export const workCrumb = [{ label: 'Work', href: '/work' }]
