import React, { useState } from "react";
import {
  FaEdit,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaUser,
  FaBullhorn,
  FaCalendarAlt,
} from "react-icons/fa";

const AnnouncementCard = ({
  announcement,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const handleToggle = () => {
    setShowDetails((prev) => !prev);
  };

  // Format date nicely
  const formatDate = (dateVal) => {
    if (!dateVal) return "Recently";
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return dateVal;
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateVal;
    }
  };

  const authorName =
    announcement.createdBy && typeof announcement.createdBy === "object"
      ? `${announcement.createdBy.firstName || ""} ${announcement.createdBy.lastName || ""}`.trim() ||
        announcement.createdBy.name ||
        announcement.createdBy.email
      : announcement.postedBy || null;

  return (
    <div className="group bg-white border border-gray-200/90 hover:border-blue-300 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden relative">
      {/* Left Vertical Accent Bar */}
      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-linear-to-b from-[#0476b9] to-indigo-600 opacity-80 group-hover:opacity-100 transition-opacity" />

      <div
        className="p-4 sm:p-5 pl-5 sm:pl-6 cursor-pointer select-none"
        onClick={handleToggle}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            {/* Bullhorn Icon Box */}
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0476b9] border border-blue-100/80 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 shadow-2xs">
              <FaBullhorn size={16} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0476b9] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                  Announcement
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-gray-900 break-words group-hover:text-[#0476b9] transition-colors leading-snug">
                {announcement.title}
              </h3>

              {/* Metadata Row */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <FaCalendarAlt size={11} className="text-gray-400" />
                  {formatDate(announcement.createdAt)}
                </span>

                {authorName && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1.5 font-semibold text-gray-700 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full text-[11px]">
                      <FaUser size={9} className="text-blue-500" />
                      {authorName}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {showActions && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(announcement)}
                  className="w-8.5 h-8.5 flex items-center justify-center rounded-xl text-blue-600 bg-blue-50/80 hover:bg-blue-100 border border-blue-100 transition cursor-pointer shadow-2xs"
                  title="Edit announcement"
                >
                  <FaEdit size={13} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onDelete(announcement._id || announcement.id)
                  }
                  className="w-8.5 h-8.5 flex items-center justify-center rounded-xl text-red-600 bg-red-50/80 hover:bg-red-100 border border-red-100 transition cursor-pointer shadow-2xs"
                  title="Delete announcement"
                >
                  <FaTrash size={12} />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleToggle}
              className="w-8.5 h-8.5 flex items-center justify-center rounded-xl text-gray-500 bg-gray-100 hover:bg-gray-200 border border-gray-200 transition cursor-pointer shadow-2xs"
              title={showDetails ? "Hide content" : "View content"}
            >
              {showDetails ? (
                <FaChevronUp size={12} />
              ) : (
                <FaChevronDown size={12} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Details Section */}
      {showDetails && (
        <div className="border-t border-gray-100 bg-linear-to-b from-gray-50/60 to-gray-50 p-5 pl-6 sm:pl-7">
          <div>
            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
              Announcement Message
            </h4>
            <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap break-words font-normal">
              {announcement.description && announcement.description.trim()
                ? announcement.description
                : "No additional description provided."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnouncementCard;