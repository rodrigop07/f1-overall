export function PageSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      <div className="space-y-3 border-b border-white/[0.08] pb-7">
        <div className="h-4 w-36 animate-pulse rounded bg-white/[0.06]" />
        <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="h-4 w-[32rem] max-w-full animate-pulse rounded bg-white/[0.04]" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((k) => (
          <div key={k} className="h-48 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.03]" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.03]" />
    </div>
  );
}

export function CardGridSkeleton({ count = 3, heightClass = 'h-52' }: { count?: number; heightClass?: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className={`${heightClass} animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.03]`}
        />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-4" aria-hidden="true">
      {Array.from({ length: rows }, (_, idx) => (
        <div key={idx} className="h-10 animate-pulse rounded-lg bg-white/[0.04]" />
      ))}
    </div>
  );
}
