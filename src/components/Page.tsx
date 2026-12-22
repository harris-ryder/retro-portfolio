import { Breadcrumb } from '@/components/Breadcrumb'

// The frame of the home page's sections (Work, Playground, Contact): the
// home page's type, top left, with a "Harris / Work" line leading back.
export function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="type-home flex min-h-dvh flex-col gap-[1.6em] p-6 sm:p-10">
      <Breadcrumb title={title} />
      {children}
    </main>
  )
}
