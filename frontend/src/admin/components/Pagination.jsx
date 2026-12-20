import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, total, pageSize = 10, onChange }) {
  const pageCount = Math.max(Number(pages) || 1, 1);
  if (pageCount <= 1 && !total) return null;
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = total ? Math.min(page * pageSize, total) : 0;
  return (
    <div className="flex flex-col gap-3 border-t border-stone-100 px-4 py-4 text-xs dark:border-stone-800 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-stone-500 dark:text-stone-400">Showing {from}–{to} of {total} records</span>
      <div className="flex items-center justify-end gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onChange(Math.max(1, page - 1))} className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700">
          <ChevronLeft size={14} /> Previous
        </button>
        <span className="min-w-16 text-center text-stone-500 dark:text-stone-400">Page {page} of {pageCount}</span>
        <button type="button" disabled={page >= pageCount} onClick={() => onChange(Math.min(pageCount, page + 1))} className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700">
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
