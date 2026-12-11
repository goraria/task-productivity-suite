import { PublishedBlocks } from "@/components/productivity/published-blocks"
import { AppBrand } from "@/components/app-brand"
import { CrudError } from "@/database/crud"
import { rawGetPublishedDocument } from "@/models/document-revision"
import { z } from "@gorth-com/structure/cores/zod"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Badge } from "@gorth-com/primitive/custom/badge"
import { Separator } from "@gorth-com/primitive/default/separator"

export const dynamic = "force-dynamic"
export default async function PublishedDocument({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const parsed = z.uuid().safeParse((await params).id)
  if (!parsed.success) notFound()
  let document
  try {
    document = await rawGetPublishedDocument(parsed.data)
  } catch (error) {
    if (error instanceof CrudError && error.status === 404) notFound()
    throw error
  }
  return (
    <main className="min-h-svh bg-background">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur sm:px-6">
        <nav aria-label="Document" className="flex min-w-0 items-center gap-3">
          <Link href="/" aria-label="Task home" className="shrink-0">
            <AppBrand />
          </Link>
          <Separator orientation="vertical" className="h-5" />
          <span className="truncate text-sm">{document.title}</span>
        </nav>
        <Badge variant="secondary">Published</Badge>
      </header>
      <div
        aria-hidden="true"
        className="h-36 bg-linear-to-br from-primary/20 via-muted to-background sm:h-56"
      />
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pb-20">
        <div className="flex flex-col gap-4">
          {document.icon && (
            <div aria-hidden="true" className="-mt-9 text-6xl">
              {document.icon}
            </div>
          )}
          <h1 className="break-words text-4xl font-semibold tracking-tight sm:text-5xl">
            {document.title}
          </h1>
        </div>
        <PublishedBlocks blocks={document.blocks} />
      </article>
    </main>
  )
}
