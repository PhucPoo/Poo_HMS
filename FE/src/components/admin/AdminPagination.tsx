interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
}

// Hiển thị dạng: ‹ 1 2 3 … trang cuối ›
export default function AdminPagination({
  currentPage,
  totalPages: rawTotalPages,
  onPageChange,
  label = 'Phân trang',
}: AdminPaginationProps) {
  const totalPages = Math.max(1, rawTotalPages);
  const windowedPages = totalPages > 4 && currentPage < totalPages - 3;
  const firstVisiblePage = windowedPages ? currentPage : Math.max(1, totalPages - 3);
  const visiblePages = Array.from(
    { length: windowedPages ? 3 : totalPages - firstVisiblePage + 1 },
    (_, index) => firstVisiblePage + index,
  );

  return (
    <div className="admin-pagination admin-pagination-end">
      <div className="admin-pagination-btns" aria-label={label}>
        <button
          type="button"
          className="admin-page-btn"
          disabled={currentPage === 1}
          aria-label="Trang trước"
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        >
          ‹
        </button>

        {visiblePages.map((pageNum) => (
          <button
            type="button"
            key={pageNum}
            className={`admin-page-btn ${pageNum === currentPage ? 'active' : ''}`}
            aria-current={pageNum === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(pageNum)}
          >
            {pageNum}
          </button>
        ))}

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <>
            <span className="admin-page-ellipsis" aria-hidden="true">…</span>
            <button
              type="button"
              className="admin-page-btn"
              aria-label={`Trang cuối, trang ${totalPages}`}
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          className="admin-page-btn"
          disabled={currentPage === totalPages}
          aria-label="Trang tiếp theo"
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        >
          ›
        </button>
      </div>
    </div>
  );
}
