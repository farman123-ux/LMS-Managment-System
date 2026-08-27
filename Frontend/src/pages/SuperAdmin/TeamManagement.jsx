import React, { useState, useEffect } from "react";
import {
  FiGrid,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiSearch,
  FiLayers,
  FiUsers,
  FiLoader,
  FiAlertCircle,
  FiX,
} from "react-icons/fi";
import { useTeamProject } from "../../context/TeamProjectContext";
import { useBatches, useStudents } from "../../context/AcademicContext";
import CreateTeam from "../../components/features/Teams/CreateTeam";
import { PageSkeleton } from "../../components/common/Skeleton";
import Pagination from "../../components/common/Pagination";

function TeamManagement() {
  const { teams = [], teamsLoading, teamsError, deleteTeam } = useTeamProject();
  const { batches = [] } = useBatches();
  const { students = [] } = useStudents();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  const getTeamName = (t) => t.teamName || t.name || "Untitled Team";
  const getLeaderName = (t) => {
    if (t.teamLead && typeof t.teamLead === "object") {
      return t.teamLead.firstName
        ? `${t.teamLead.firstName} ${t.teamLead.lastName || ""}`.trim()
        : t.teamLead.name || t.teamLead.email || "Assigned Lead";
    }
    const found = students.find((s) => (s._id || s.id) === (t.teamLead || t.lead));
    if (found) {
      return found.firstName
        ? `${found.firstName} ${found.lastName || ""}`.trim()
        : found.name;
    }
    return t.lead || "Unassigned";
  };

  const getBatchName = (t) => {
    if (t.batchId && typeof t.batchId === "object" && t.batchId.batchName) {
      return t.batchId.batchName;
    }
    const bId = t.batchId?._id || t.batchId || t.batch?._id || t.batch;
    const found = batches.find((b) => (b._id || b.id) === bId);
    return found ? found.batchName : "General";
  };

  const getMembersCount = (t) => {
    if (Array.isArray(t.members)) return t.members.length;
    return 0;
  };

  const filtered = teams.filter((t) => {
    const q = search.toLowerCase();
    const name = getTeamName(t).toLowerCase();
    const leader = getLeaderName(t).toLowerCase();
    const batch = getBatchName(t).toLowerCase();
    return name.includes(q) || leader.includes(q) || batch.includes(q);
  });

  // --------------------------------
  // PAGINATION (4 Teams per Page)
  // --------------------------------
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const currentTeams = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenAdd = () => {
    setEditingTeam(null);
    setShowModal(true);
  };

  const handleOpenEdit = (team) => {
    setEditingTeam(team);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this team?")) {
      try {
        await deleteTeam(id);
      } catch (err) {
        alert(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to delete team"
        );
      }
    }
  };

  if (teamsLoading && teams.length === 0) {
    return <PageSkeleton statCount={3} rowCount={4} />;
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FiGrid className="text-indigo-600" />
              Team Management
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Create student project groups, assign mentors and team leaders
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-xs shadow-xs transition cursor-pointer"
          >
            <FiPlus size={16} />
            Create Team
          </button>
        </div>
      </div>

      {teamsError && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 text-sm border border-red-200">
          <FiAlertCircle size={18} />
          {teamsError}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              {teams.length}
            </h2>
            <p className="text-xs text-gray-400 uppercase font-semibold mt-0.5">
              Total Teams
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FiGrid size={18} />
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <h2 className="text-2xl font-extrabold text-emerald-600">
              {
                teams.filter(
                  (t) => (t.status || "active").toLowerCase() === "active"
                ).length
              }
            </h2>
            <p className="text-xs text-gray-400 uppercase font-semibold mt-0.5">
              Active Teams
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FiUsers size={18} />
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <h2 className="text-2xl font-extrabold text-blue-600">
              {batches.length}
            </h2>
            <p className="text-xs text-gray-400 uppercase font-semibold mt-0.5">
              Active Batches
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FiLayers size={18} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs">
        <div className="relative max-w-md">
          <FiSearch
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by team name, leader, or batch..."
            className="w-full pl-10 pr-9 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-indigo-500 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FiX size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs relative min-h-40 p-5">
        {teamsLoading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10">
            <FiLoader size={24} className="text-indigo-600 animate-spin" />
          </div>
        )}

        <div className="overflow-x-auto w-full">
          <div className="min-w-155">
            <div className="grid grid-cols-5 px-4 py-3 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-wider rounded-xl mb-2">
              <span className="col-span-2">Team Name</span>
              <span>Team Leader</span>
              <span>Batch</span>
              <span className="text-right">Actions</span>
            </div>

            <div className="divide-y divide-gray-100">
              {currentTeams.map((item) => (
                <div
                  key={item._id || item.id}
                  className="grid grid-cols-5 px-4 py-3.5 items-center hover:bg-gray-50/80 text-sm transition rounded-xl"
                >
                  <div className="col-span-2">
                    <div className="font-bold text-gray-900">
                      {getTeamName(item)}
                    </div>
                    <div className="text-xs text-gray-400">
                      {getMembersCount(item)} Assigned Members
                    </div>
                  </div>
                  <span className="text-xs text-gray-700 font-semibold">
                    {getLeaderName(item)}
                  </span>
                  <div>
                    <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-semibold">
                      {getBatchName(item)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-2 text-gray-400">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                      title="Edit Team"
                    >
                      <FiEdit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id || item.id)}
                      className="p-1.5 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Delete Team"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}

              {!teamsLoading && filtered.length === 0 && (
                <div className="py-12 text-center text-sm text-gray-400">
                  No teams found. Click "Create Team" to add a new project group.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemsPerPage={itemsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
          className="mt-4"
        />
      </div>

      {/* Real Team Modal */}
      {showModal && (
        <CreateTeam
          closeModal={() => setShowModal(false)}
          initialData={editingTeam}
          editingTeam={editingTeam}
        />
      )}
    </div>
  );
}

export default TeamManagement;
