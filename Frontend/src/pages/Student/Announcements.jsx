import React, { useState, useEffect } from "react";
import { FaBullhorn, FaTimes } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import { useAnnouncement } from "../../context/AnnouncementContext";
import AnnouncementCard from "../../components/features/Announcements/AnnouncementCard";
import Pagination from "../../components/common/Pagination";

const Announcements = () => {
  const { announcements = [] } = useAnnouncement();
  const [search, setSearch] = useState("");

  // Filter announcements by search
  const filteredAnnouncements = announcements.filter((announcement) => {
    if (!search.trim()) return true;
    const query = search.toLowerCase().trim();
    const titleMatch = announcement.title?.toLowerCase().includes(query);
    const descMatch = announcement.description?.toLowerCase().includes(query);
    return titleMatch || descMatch;
  });

  // Pagination logic (4 items per page)
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(
    1,
    Math.ceil(filteredAnnouncements.length / itemsPerPage)
  );

  // Reset to page 1 on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // Keep page within bounds
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const currentAnnouncements = filteredAnnouncements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="w-full bg-gray-50/60 min-h-screen">
      <div className="w-full px-4 sm:px-6 lg:px-4 py-8">
        {/* Top Header Card */}
        <div className="w-full bg-white border border-gray-200/80 rounded-2xl shadow-xs p-5 mb-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 shrink-0 rounded-2xl bg-blue-50 text-[#0476b9] border border-blue-100/80 flex items-center justify-center shadow-2xs">
                <FaBullhorn size={20} />
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-0.5">
                  <span>Student Portal</span>
                  <span>›</span>
                  <span className="font-semibold text-gray-800">
                    Announcements
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                  Announcements
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Stay updated with official bootcamp news, schedule revisions, and notices.
                </p>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <FiSearch
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search announcements..."
                className="w-full pl-10 pr-10 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9] transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  title="Clear search"
                >
                  <FaTimes size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Announcements List Container */}
        <div className="w-full bg-white border border-gray-200/80 rounded-2xl shadow-xs p-5">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">
                {search.trim() ? "Search Results" : "Latest Announcements"}
              </h2>
              <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">
                {filteredAnnouncements.length}
              </span>
            </div>

            <span className="text-xs text-gray-400 font-medium hidden sm:inline">
              Showing 4 announcements per page
            </span>
          </div>

          {filteredAnnouncements.length === 0 ? (
            <div className="w-full border border-dashed border-gray-200 rounded-2xl p-12 text-center bg-gray-50/50">
              <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 text-[#0476b9] flex items-center justify-center mb-3 border border-blue-100">
                <FaBullhorn size={20} />
              </div>

              <h3 className="text-base font-bold text-gray-800">
                {search.trim()
                  ? "No matching announcements found"
                  : "No announcements yet"}
              </h3>

              <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                {search.trim()
                  ? `No announcements match "${search}". Try searching with a different keyword.`
                  : "There are currently no announcements broadcasted by your instructors."}
              </p>

              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-100 transition cursor-pointer"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="w-full flex flex-col gap-3.5">
                {currentAnnouncements.map((announcement, idx) => (
                  <AnnouncementCard
                    key={announcement._id || announcement.id || idx}
                    announcement={announcement}
                    showActions={false}
                  />
                ))}
              </div>

              {/* PAGINATION */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredAnnouncements.length}
                itemsPerPage={itemsPerPage}
                onPageChange={(page) => setCurrentPage(page)}
                className="mt-6"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Announcements;
