import { Database } from 'lucide-react';

export function SupabaseSetupNotice() {
  return (
    <div className="mb-6 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-sm text-amber-950 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <Database className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1.5 min-w-0">
          <p className="font-semibold">Supabase environment variables required</p>
          <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
            Add <code className="font-mono px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">.env</code> file (see{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">.env.example</code>) and run{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">supabase/schema.sql</code> in the Supabase SQL Editor to enable authentication and persistence.
          </p>
        </div>
      </div>
    </div>
  );
}
