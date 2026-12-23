import { Breadcrumb } from '@/components/Breadcrumb'

// The frame of the home page's sections (Work, Playground, Contact): the
// home page's type, top left, with a "Harris → Playground" line leading
// back. Its margins are the Work frame's (see .frame-article).
export function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="type-home flex min-h-dvh flex-col gap-[1.6em] p-6 lg:px-[43px] lg:py-[46px]">
      <Breadcrumb title={title} />
      {children}
    </main>
  )
}
