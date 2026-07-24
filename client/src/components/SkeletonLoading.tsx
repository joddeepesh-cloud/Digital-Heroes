export default function SkeletonLoading() {
  return (
    <div className="w-full space-y-6 animate-pulse" aria-hidden="true">
      {/* Score and Overview Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 glass-card rounded-2xl p-6 flex flex-col items-center justify-center min-h-[220px]">
          <div className="h-28 w-28 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
            <div className="h-16 w-16 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
          </div>
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded mt-4"></div>
        </div>
        <div className="md:col-span-2 glass-card rounded-2xl p-6 space-y-4 flex flex-col justify-center">
          <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
          <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded"></div>
          <div className="space-y-2 mt-2">
            <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
      </div>

      {/* Grid of Metric Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, idx) => (
          <div key={idx} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
              <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded"></div>
            </div>
            <div className="h-7 w-20 bg-slate-300 dark:bg-slate-700 rounded"></div>
            <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
