import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiFolder,
  FiUsers,
  FiArrowRight,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";
import { useTeamProject } from "../../../context/TeamProjectContext";

function ProjectCard({ project, team, onEdit }) {
  const navigate = useNavigate();
  const { deleteProject } = useTeamProject();

  const projectId = project.id || project._id;
  const projectTitle =
    project.projectName || project.name || project.title || "Untitled Project";

  const handleDelete = () => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${projectTitle}"?`
    );

    if (confirmDelete) {
      deleteProject(projectId);
    }
  };

  // Format date nicely
  const formatDate = (date) => {
    if (!date) return "Not set";
    const formattedDate = new Date(date);
    if (isNaN(formattedDate.getTime())) return "Not set";

    return formattedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate days remaining or duration
  const getDeadlineStatus = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const end = new Date(deadline);
    if (isNaN(end.getTime())) return null;

    const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: "Expired", isUrgent: true };
    if (diffDays === 0) return { label: "Due Today", isUrgent: true };
    if (diffDays <= 3) return { label: `${diffDays}d left`, isUrgent: true };
    return { label: `${diffDays} days left`, isUrgent: false };
  };

  const statusStr = String(project.status || "Pending").toLowerCase().trim();
  const isCompleted = statusStr === "completed";
  const isInProgress = statusStr === "in progress" || statusStr === "inprogress";

  const progressPercent = isCompleted
    ? 100
    : isInProgress
    ? project.progress !== undefined
      ? Number(project.progress)
      : 55
    : 0;

  const deadlineStatus = getDeadlineStatus(project.deadline);
  const assignedTeamName =
    team?.teamName ||
    team?.name ||
    project.teamId?.teamName ||
    project.team?.teamName ||
    project.team?.name ||
    "Unassigned";

  return (
    <div className="group bg-white border border-gray-200/90 hover:border-blue-300 rounded-2xl p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full relative overflow-hidden">
      {/* Top Accent Status Indicator Bar */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 transition-opacity ${
          isCompleted
            ? "bg-linear-to-r from-emerald-400 to-teal-500"
            : isInProgress
            ? "bg-linear-to-r from-blue-500 to-cyan-400"
            : "bg-linear-to-r from-amber-400 to-orange-400"
        }`}
      />

      <div>
        {/* Header with Project Icon and Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-200 ${
                isCompleted
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                  : isInProgress
                  ? "bg-blue-50 text-blue-600 border border-blue-100"
                  : "bg-amber-50 text-amber-600 border border-amber-100"
              }`}
            >
              <FiFolder size={20} />
            </div>

            <div className="min-w-0">
              <h2
                className="text-base font-bold text-gray-900 truncate leading-snug group-hover:text-blue-600 transition-colors"
                title={projectTitle}
              >
                {projectTitle}
              </h2>

              <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                Created: {project.createdAt ? formatDate(project.createdAt) : "Recently"}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap border shrink-0 ${
              isCompleted
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : isInProgress
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isCompleted
                  ? "bg-emerald-500"
                  : isInProgress
                  ? "bg-blue-500 animate-pulse"
                  : "bg-amber-500"
              }`}
            />
            {isCompleted ? "Completed" : isInProgress ? "In Progress" : "Pending"}
          </span>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Assigned Team Banner */}
        <div className="mt-3.5 p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
              <FiUsers size={12} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">
                Assigned Team
              </span>
              <span className="text-xs font-bold text-gray-800 truncate block">
                {assignedTeamName}
              </span>
            </div>
          </div>

          <span className="text-[10px] font-bold text-[#0476b9] bg-white border border-blue-100 px-2 py-0.5 rounded-full shrink-0 shadow-2xs">
            Team Squad
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3.5">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[11px] font-semibold text-gray-500">Progress</span>
            <span className="text-xs font-extrabold text-gray-800">
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isCompleted
                  ? "bg-emerald-500"
                  : isInProgress
                  ? "bg-[#0476b9]"
                  : "bg-gray-300"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Timeline Dates */}
        <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-gray-100">
          <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-2">
            <div className="flex items-center gap-1 text-gray-400 text-[10px] font-semibold">
              <FiCalendar size={11} />
              <span>START DATE</span>
            </div>
            <p className="text-xs font-bold text-gray-800 mt-0.5 truncate">
              {formatDate(project.startDate)}
            </p>
          </div>

          <div
            className={`border rounded-xl p-2 ${
              deadlineStatus?.isUrgent
                ? "bg-red-50/60 border-red-100"
                : "bg-blue-50/50 border-blue-100"
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-semibold ${
                deadlineStatus?.isUrgent ? "text-red-500" : "text-blue-500"
              }`}
            >
              <div className="flex items-center gap-1">
                <FiClock size={11} />
                <span>DEADLINE</span>
              </div>
              {deadlineStatus && (
                <span className="text-[9px] font-extrabold px-1 rounded bg-white shadow-2xs">
                  {deadlineStatus.label}
                </span>
              )}
            </div>
            <p
              className={`text-xs font-bold mt-0.5 truncate ${
                deadlineStatus?.isUrgent ? "text-red-700" : "text-gray-800"
              }`}
            >
              {formatDate(project.deadline)}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={() => navigate(`/projects/${projectId}`)}
          className="flex-1 flex items-center justify-center gap-1.5 bg-[#0476b9] hover:bg-[#03669f] text-white py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-xs group/btn"
        >
          <span>View Project</span>
          <FiArrowRight
            size={13}
            className="group-hover/btn:translate-x-0.5 transition-transform"
          />
        </button>

        <button
          type="button"
          onClick={() => onEdit(project)}
          title="Edit Project"
          className="w-8.5 h-8.5 flex items-center justify-center border border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <FiEdit2 size={13} />
        </button>

        <button
          type="button"
          onClick={handleDelete}
          title="Delete Project"
          className="w-8.5 h-8.5 flex items-center justify-center border border-gray-200 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <FiTrash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export default ProjectCard;