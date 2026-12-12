export function JobCardSkeleton() {
  return (
    <div className="hf-card rounded-2xl p-5 space-y-4">
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-2xl hf-skeleton shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/5 rounded-lg hf-skeleton" />
          <div className="h-3 w-2/5 rounded-lg hf-skeleton" />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-20 rounded-full hf-skeleton" />
        <div className="h-6 w-24 rounded-full hf-skeleton" />
        <div className="h-6 w-16 rounded-full hf-skeleton" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-hf-border">
        <div className="h-4 w-28 rounded-lg hf-skeleton" />
        <div className="h-8 w-24 rounded-xl hf-skeleton" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="hf-card rounded-2xl p-5 space-y-3">
            <div className="h-3.5 w-28 rounded hf-skeleton" />
            <div className="h-8 w-16 rounded hf-skeleton" />
            <div className="h-3 w-36 rounded hf-skeleton" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 hf-card rounded-2xl p-6 h-72 hf-skeleton" />
        <div className="hf-card rounded-2xl p-6 h-72 hf-skeleton" />
      </div>
    </div>
  );
}
