interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-8" aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 text-sm border border-slate-300 rounded-[2px] disabled:opacity-40 hover:bg-slate-50"
      >
        Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={`px-3 py-1.5 text-sm border rounded-[2px] font-medium ${
            p === page
              ? 'bg-primary text-white border-primary'
              : 'bg-white text-ink border-slate-300 hover:bg-slate-50'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 text-sm border border-slate-300 rounded-[2px] disabled:opacity-40 hover:bg-slate-50"
      >
        Next
      </button>
    </nav>
  );
}
