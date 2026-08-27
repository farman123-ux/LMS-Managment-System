import React from "react";
import { useNavigate } from "react-router-dom";
import { useTeamProject } from "../../../context/TeamProjectContext";
import {
  FiEdit2,
  FiTrash2,
  FiUsers,
  FiUserCheck,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiLayers,
} from "react-icons/fi";

function getInitial(name) {
  return name ? name.charAt(0).toUpperCase() : "?";
}

function TeamCard({ team, onEdit }) {
  const navigate = useNavigate();

  const { getTeamProjects, deleteTeam } = useTeamProject();

  const teamId = team._id || team.id;
  const teamName = team.teamName || team.name || "Untitled Team";
  const teamProjects = getTeamProjects ? getTeamProjects(teamId) : [];

  const completed = teamProjects.filter(
    (project) => String(project.status).toLowerCase() === "completed"
  ).length;

  const progress = teamProjects.filter(
    (project) =>
      String(project.status).toLowerCase() === "in progress" ||
      String(project.status).toLowerCase() === "inprogress"
  ).length;

  const pending = teamProjects.filter(
    (project) =>
      String(project.status).toLowerCase() === "pending" ||
      !project.status
  ).length;

  const members = Array.isArray(team.members) ? team.members : [];
  const teamLeadName =
    team.teamLead?.name ||
    (team.teamLead?.firstName
      ? `${team.teamLead.firstName} ${team.teamLead.lastName || ""}`.trim()
      : null) ||
    team.lead ||
    null;

  const teamLeadAvatar =
    team.teamLead?.profilePicture ||
    team.teamLead?.profileImage ||
    team.teamLead?.image ||
    null;

  const batchName =
    team.batchId?.batchName ||
    (typeof team.batch === "object" ? team.batch?.batchName : null) ||
    null;

  const handleDelete = () => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${teamName}"?`
    );

    if (confirmDelete) {
      deleteTeam(teamId);
    }
  };

  return (
    <div className="group bg-white border border-gray-200/90 hover:border-blue-300 rounded-2xl p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full relative overflow-hidden">
      {/* Top Accent Gradient Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 via-indigo-500 to-cyan-400 opacity-80 group-hover:opacity-100 transition-opacity" />

      <div>
        {/* Header with Team Avatar and Batch */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-200">
              {getInitial(teamName)}
            </div>

            <div className="min-w-0">
              <h2
                className="text-base font-bold text-gray-900 truncate leading-snug group-hover:text-blue-600 transition-colors"
                title={teamName}
              >
                {teamName}
              </h2>

              <div className="flex items-center gap-1.5 mt-1">
                {batchName ? (
                  <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[11px] font-semibold border border-blue-100">
                    <FiLayers size={10} className="text-blue-500" />
                    <span className="truncate max-w-[120px]">{batchName}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-600 px-2 py-0.5 rounded-md text-[11px] font-medium border border-gray-200">
                    General Batch
                  </span>
                )}

                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Leader Banner */}
        <div className="mt-4 p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-blue-200">
              {teamLeadAvatar ? (
                <img
                  src={teamLeadAvatar}
                  alt={teamLeadName || "Lead"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FiUserCheck size={13} className="text-blue-600" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block">
                Team Lead
              </span>
              <span className="text-xs font-bold text-gray-800 truncate block">
                {teamLeadName || "Unassigned"}
              </span>
            </div>
          </div>

          <span className="text-[10px] font-bold text-blue-600 bg-white border border-blue-100 px-2 py-0.5 rounded-full shrink-0 shadow-2xs">
            Leader
          </span>
        </div>

        {/* Member Avatar Stack */}
        <div className="mt-3.5 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1 font-medium text-gray-600">
              <FiUsers size={13} className="text-gray-400" />
              Team Roster
            </span>
            <span className="text-xs font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded-full">
              {members.length} {members.length === 1 ? "Member" : "Members"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center -space-x-2 overflow-hidden py-1">
              {members.slice(0, 5).map((member, idx) => {
                const avatar =
                  member.profilePicture ||
                  member.profileImage ||
                  member.image;
                const memberName =
                  member.name ||
                  (member.firstName
                    ? `${member.firstName} ${member.lastName || ""}`.trim()
                    : `Member ${idx + 1}`);

                return (
                  <div
                    key={member._id || member.id || idx}
                    title={memberName}
                    className="w-8 h-8 rounded-full bg-linear-to-br from-[#0476b9] to-blue-700 text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-xs overflow-hidden shrink-0 transition-transform hover:scale-115 hover:z-10"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={memberName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitial(memberName)
                    )}
                  </div>
                );
              })}

              {members.length > 5 && (
                <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-[10px] font-bold border-2 border-white shadow-xs shrink-0">
                  +{members.length - 5}
                </div>
              )}

              {members.length === 0 && (
                <span className="text-xs text-gray-400 italic">
                  No members added yet
                </span>
              )}
            </div>

            <span className="text-[11px] text-gray-400 font-medium">
              {teamProjects.length}{" "}
              {teamProjects.length === 1 ? "Project" : "Projects"}
            </span>
          </div>
        </div>

        {/* Project Mini Stats Bar */}
        <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-gray-100">
          <div className="bg-emerald-50/80 border border-emerald-100/90 rounded-xl p-2 text-center transition-colors hover:bg-emerald-100/70">
            <div className="flex items-center justify-center gap-1 text-emerald-600 mb-0.5">
              <FiCheckCircle size={11} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Done
              </span>
            </div>
            <p className="text-emerald-700 font-extrabold text-sm">{completed}</p>
          </div>

          <div className="bg-blue-50/80 border border-blue-100/90 rounded-xl p-2 text-center transition-colors hover:bg-blue-100/70">
            <div className="flex items-center justify-center gap-1 text-blue-600 mb-0.5">
              <FiClock size={11} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Active
              </span>
            </div>
            <p className="text-blue-700 font-extrabold text-sm">{progress}</p>
          </div>

          <div className="bg-amber-50/80 border border-amber-100/90 rounded-xl p-2 text-center transition-colors hover:bg-amber-100/70">
            <div className="flex items-center justify-center gap-1 text-amber-600 mb-0.5">
              <FiAlertCircle size={11} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Wait
              </span>
            </div>
            <p className="text-amber-700 font-extrabold text-sm">{pending}</p>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={() => navigate(`/teams/${teamId}`)}
          className="flex-1 flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-[#0476b9] text-[#0476b9] hover:text-white py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs group/btn"
        >
          <span>View Team</span>
          <FiArrowRight
            size={13}
            className="group-hover/btn:translate-x-0.5 transition-transform"
          />
        </button>

        <button
          type="button"
          onClick={() => onEdit(team)}
          title="Edit Team"
          className="w-8.5 h-8.5 flex items-center justify-center border border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <FiEdit2 size={13} />
        </button>

        <button
          type="button"
          onClick={handleDelete}
          title="Delete Team"
          className="w-8.5 h-8.5 flex items-center justify-center border border-gray-200 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <FiTrash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export default TeamCard;