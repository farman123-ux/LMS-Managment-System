import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaBullhorn, FaPlus, FaTimes } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import AnnouncementCard from "./AnnouncementCard";
import AnnouncementForm from "./AnnouncementForm";
import { useAnnouncement } from "../../../context/AnnouncementContext";
import Pagination from "../../common/Pagination";

const Announcement = () => {
  const location = useLocation();
  const isSuperAdmin = location.pathname.startsWith("/superadmin");

  const {
    announcements = [],
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useAnnouncement();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  // --------------------------------
  // FILTER BY SEARCH
  // --------------------------------
  const filteredAnnouncements = announcements.filter((announcement) => {
    if (!search.trim()) return true;
    const query = search.toLowerCase().trim();
    const titleMatch = announcement.title?.toLowerCase().includes(query);
    const descMatch = announcement.description?.toLowerCase().includes(query);
    return titleMatch || descMatch;
  });

  // --------------------------------
  // PAGINATION (4 Announcements per Page)
  // --------------------------------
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

  const handleSubmit = async (data) => {
    try {
      if (editingAnnouncement) {
        await updateAnnouncement(
          editingAnnouncement._id || editingAnnouncement.id,
          data
        );
      } else {
        await addAnnouncement(data);
      }

      setEditingAnnouncement(null);
      setShowForm(false);
      setCurrentPage(1);
    } catch (err) {
      console.error("Error submitting announcement:", err);
    }
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (confirmDelete) {
      try {
        await deleteAnnouncement(id);
      } catch (err) {
        console.error("Error deleting announcement:", err);
      }
    }
  };

  const handleCancel = () => {
    setEditingAnnouncement(null);
    setShowForm(false);
  };

  const handleCreate = () => {
    setEditingAnnouncement(null);
    setShowForm((prev) => !prev);
  };

  return (
    <div className="w-full bg-gray-50/60 min-h-screen">
      {/* Header */}
      <div className="pt-6 px-4 sm:px-6">
        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-1">
          <span>{isSuperAdmin ? "Super Admin" : "Admin"}</span>
          <span>›</span>
          <span className="font-semibold text-gray-800">Announcements</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-100 text-[#0476b9] flex items-center justify-center shadow-xs">
              <FaBullhorn size={18} />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                Announcements
              </h1>
              <p className="text-sm text-gray-500 truncate">
                Publish campus updates, notifications, and notices for all students and mentors.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0476b9] hover:bg-[#03669f] text-white rounded-xl font-semibold text-sm transition shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <FaPlus
              size={13}
              className={`transition-transform duration-200 ${
                showForm && !editingAnnouncement ? "rotate-45" : ""
              }`}
            />
            <span>
              {showForm && !editingAnnouncement
                ? "Close Form"
                : "Create Announcement"}
            </span>
          </button>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 mt-5 pb-10">
        {/* Search Bar */}
        <div className="w-full bg-white border border-gray-200/80 rounded-2xl shadow-xs p-4 mb-4">
          <div className="relative w-full sm:w-80 md:w-96">
            <FiSearch
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements by title or content..."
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

        {/* Announcement Form (Opens in place) */}
        {showForm && (
          <div className="w-full mb-6">
            <AnnouncementForm
              onSubmit={handleSubmit}
              editingAnnouncement={editingAnnouncement}
              onCancel={handleCancel}
            />
          </div>
        )}

        {/* Announcement List */}
        <div className="w-full bg-white border border-gray-200/80 rounded-2xl shadow-xs p-5">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">
                {search.trim() ? "Search Results" : "All Announcements"}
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
                  ? `No announcements match "${search}". Try checking for typos or searching for different keywords.`
                  : "Create your first announcement to broadcast updates with students and mentors."}
              </p>

              {search.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-100 transition cursor-pointer"
                >
                  Clear Search
                </button>
              ) : (
                !showForm && (
                  <button
                    type="button"
                    onClick={handleCreate}
                    className="mt-4 px-5 py-2.5 bg-[#0476b9] hover:bg-[#03669f] text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-xs"
                  >
                    + Create Announcement
                  </button>
                )
              )}
            </div>
          ) : (
            <>
              {/* LIST OF 4 PER PAGE */}
              <div className="w-full flex flex-col gap-3.5">
                {currentAnnouncements.map((announcement, idx) => (
                  <AnnouncementCard
                    key={announcement._id || announcement.id || idx}
                    announcement={announcement}
                    onEdit={handleEdit}
                    onDelete={() =>
                      handleDelete(announcement._id || announcement.id)
                    }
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

export default Announcement;
