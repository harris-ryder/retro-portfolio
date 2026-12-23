import { Fragment } from 'react'
import Link from 'next/link'

// Between two steps, the design system's arrow (from its Figma file) at the
// size of the text, centred on its capitals. The extra space is a pixel
// wider before it than after, as the capitals that follow bring some of
// their own, so the two sides look the same.
const Arrow = () => (
  <>
    {' '}
    <img src="/images/icons/arrow-right.svg" alt="" width={24} height={24} draggable={false} className="ml-[4px] mr-[3px] inline size-[1em] align-[-0.14em]" />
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
