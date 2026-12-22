import { Fragment } from 'react'
import Link from 'next/link'

// A page's place in the site, "Harris / Work / <title>": the home page,
// the links between, and the page itself, which is plain text, all in the
// body's dark ink. Two deep, the home page is a grandparent and shortens
// to "..", as in a file path, so an article reads ".. / Work / <title>".
export function Breadcrumb({ title, parents = [], className }: {
  title: string
  parents?: { label: string; href: string }[]
  className?: string
}) {
  return (
    <p className={`text-body${className ? ` ${className}` : ''}`}>
      <Link href="/" aria-label="Harris" className="no-underline">{parents.length ? '..' : 'Harris'}</Link>
      {parents.map(p => (
        <Fragment key={p.href}>
          {' / '}
          <Link href={p.href} className="no-underline">{p.label}</Link>
        </Fragment>
      ))}
      {' / '}
      <span aria-current="page">{title}</span>
    </p>
  )
}

export const workCrumb = [{ label: 'Work', href: '/work' }]
