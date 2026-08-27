import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  FiSearch,
  FiUsers,
  FiPlus,
  FiUserCheck,
  FiLayers,
  FiX,
} from "react-icons/fi";
import { useTeamProject } from "../../../context/TeamProjectContext";
import TeamCard from "./TeamCard";
import CreateTeam from "./CreateTeam";
import Pagination from "../../common/Pagination";

function TeamManagement() {
  const location = useLocation();
  const isSuperAdmin = location.pathname.startsWith("/superadmin");
  const { teams = [], fetchTeams } = useTeamProject();

  useEffect(() => {
    if (fetchTeams) fetchTeams();
  }, [fetchTeams]);

  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [search, setSearch] = useState("");

  const totalTeams = teams.length;

  const totalMembers = teams.reduce(
    (total, team) => total + (team.members?.length || 0),
    0
  );

  const totalLeaders = teams.filter(
    (team) => (team.lead && String(team.lead).trim() !== "") || team.teamLead
  ).length;

  const getTeamName = (team) => team?.teamName || team?.name || "Untitled Team";

  const filteredTeams = teams.filter((team) =>
    getTeamName(team).toLowerCase().includes(search.toLowerCase())
  );

  // --------------------------------
  // PAGINATION (4 Teams per Page)
  // --------------------------------
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filteredTeams.length / itemsPerPage));

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // Keep page within bounds
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const currentTeams = filteredTeams.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleCreate = () => {
    setEditingTeam(null);
    setShowModal(true);
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTeam(null);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50/60 p-3 sm:p-6">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-1">
          <span>{isSuperAdmin ? "Super Admin" : "Admin"}</span>
          <span>›</span>
          <span className="font-semibold text-gray-800">Team Management</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Team Management
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Create, organize student project groups, and manage squad leaders.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center justify-center gap-2 bg-[#0476b9] hover:bg-[#03669f] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer shadow-sm shrink-0 self-start sm:self-auto"
          >
            <FiPlus size={16} />
            <span>Create Team</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar + Search */}
      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs p-4 sm:p-5 mb-6">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* KPI Stats */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="bg-blue-50/70 border border-blue-100/90 rounded-xl p-3 sm:px-4 sm:py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-[#0476b9]">
                <FiUsers size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Teams
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#0476b9] mt-0.5">
                {totalTeams}
              </p>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-100/90 rounded-xl p-3 sm:px-4 sm:py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-emerald-600">
                <FiUsers size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Members
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-0.5">
                {totalMembers}
              </p>
            </div>

            <div className="bg-purple-50/70 border border-purple-100/90 rounded-xl p-3 sm:px-4 sm:py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-purple-600">
                <FiUserCheck size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Leaders
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-purple-600 mt-0.5">
                {totalLeaders}
              </p>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <FiSearch
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search team by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9] transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                title="Clear search"
              >
                <FiX size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TEAM CARDS CONTAINER */}
      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs p-5">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900">
              {search.trim() ? "Search Results" : "All Project Teams"}
            </h2>
            <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">
              {filteredTeams.length}
            </span>
          </div>

          <span className="text-xs text-gray-400 font-medium hidden sm:inline">
            Showing 4 teams per page
          </span>
        </div>

        {filteredTeams.length === 0 ? (
          <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-12 text-center my-2">
            <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-3 border border-blue-100">
              <FiUsers size={26} />
            </div>

            <h2 className="text-base font-bold text-gray-800">
              {search ? "No Teams Found" : "No Teams Yet"}
            </h2>

            <p className="text-gray-500 text-xs mt-1 max-w-sm mx-auto">
              {search
                ? `No teams matched "${search}". Try searching with a different keyword.`
                : "Create your first team squad to get started with group assignments and projects."}
            </p>

            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-100 transition cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreate}
                className="mt-4 bg-[#0476b9] text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#03669f] transition cursor-pointer shadow-xs"
              >
                + Create First Team
              </button>
            )}
          </div>
        ) : (
          <>
            {/* GRID OF 4 PER PAGE */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4.5">
              {currentTeams.map((team) => (
                <TeamCard
                  key={team._id || team.id}
                  team={team}
                  onEdit={handleEdit}
                />
              ))}
            </div>

            {/* PAGINATION */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredTeams.length}
              itemsPerPage={itemsPerPage}
              onPageChange={(page) => setCurrentPage(page)}
              className="mt-6"
            />
          </>
        )}
      </div>

      {showModal && (
        <CreateTeam closeModal={closeModal} editingTeam={editingTeam} />
      )}
    </div>
  );
}

export default TeamManagement;