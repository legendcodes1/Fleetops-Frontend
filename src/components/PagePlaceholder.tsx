type PagePlaceholderProps = {
  title: string
  description: string
  preview?: boolean
}

export function PagePlaceholder({
  title,
  description,
  preview = false,
}: PagePlaceholderProps) {
  return (
    <section aria-labelledby="page-title">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 id="page-title" className="text-2xl font-semibold tracking-tight">
              {title}
            </h1>
            {preview && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                Preview
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <div className="min-h-96 rounded-xl border border-dashed border-slate-300 bg-white">
        <div className="grid min-h-96 place-items-center p-8 text-center">
          <div>
            <p className="font-medium text-slate-700">Scaffold placeholder</p>
            <p className="mt-1 text-sm text-slate-500">
              Awaiting backend contracts and implementation.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
