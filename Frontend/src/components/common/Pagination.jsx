import React from "react";
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";

function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 4,
  onPageChange,
  className = "",
}) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers with smart ellipses
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 pb-2 border-t border-gray-100 ${className}`}
    >
      {/* Items count info */}
      <div className="text-xs text-gray-500 font-medium">
        {totalItems > 0 ? (
          <span>
            Showing <span className="font-bold text-gray-800">{startItem}</span> to{" "}
            <span className="font-bold text-gray-800">{endItem}</span> of{" "}
            <span className="font-bold text-gray-800">{totalItems}</span> items
          </span>
        ) : (
          <span>
            Page <span className="font-bold text-gray-800">{currentPage}</span> of{" "}
            <span className="font-bold text-gray-800">{totalPages}</span>
          </span>
        )}
      </div>

      {/* Pagination controls */}
      <div className="flex items-center gap-1.5">
        {/* First Page button (for large page counts) */}
        {totalPages > 4 && (
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            title="First Page"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition cursor-pointer border border-gray-200"
          >
            <FiChevronsLeft size={14} />
          </button>
        )}

        {/* Previous button */}
        <button
          type="button"
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 h-8 rounded-lg text-xs font-semibold text-gray-600 hover:text-[#0476b9] hover:bg-blue-50 border border-gray-200 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-gray-400 disabled:cursor-not-allowed transition cursor-pointer shadow-2xs"
        >
          <FiChevronLeft size={14} />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {pages.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="w-8 h-8 flex items-center justify-center text-xs text-gray-400 font-bold select-none"
                >
                  …
                </span>
              );
            }

            const isActive = p === currentPage;
            return (
              <button
                key={`page-${p}`}
                type="button"
                onClick={() => onPageChange(p)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-[#0476b9] text-white shadow-xs"
                    : "text-gray-700 hover:bg-gray-100 hover:text-[#0476b9] border border-gray-200"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 h-8 rounded-lg text-xs font-semibold text-gray-600 hover:text-[#0476b9] hover:bg-blue-50 border border-gray-200 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-gray-400 disabled:cursor-not-allowed transition cursor-pointer shadow-2xs"
        >
          <span className="hidden sm:inline">Next</span>
          <FiChevronRight size={14} />
        </button>

        {/* Last Page button (for large page counts) */}
        {totalPages > 4 && (
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            title="Last Page"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition cursor-pointer border border-gray-200"
          >
            <FiChevronsRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export default Pagination;
