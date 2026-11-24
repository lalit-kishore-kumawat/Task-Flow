interface LoaderProps {
  variant?: 'page' | 'list';
  label?: string;
}

export function Loader({ variant = 'list', label = 'Loading...' }: LoaderProps) {
  if (variant === 'page') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 px-4">
        <div
          className="w-7 h-7 rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-400 animate-spin"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium">{label}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="px-4 py-4 flex items-start gap-3 animate-pulse">
          <div className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-800 mt-0.5 shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-2/3 max-w-xs rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-1/2 max-w-sm rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
      ))}
    </div>
  );
}
