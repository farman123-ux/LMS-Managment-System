import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  FiSearch,
  FiPlus,
  FiFolder,
  FiUsers,
  FiLayers,
  FiUserCheck,
  FiLoader,
  FiX,
} from "react-icons/fi";
import { useTeamProject } from "../../../context/TeamProjectContext";
import { useStudents } from "../../../context/AcademicContext";
import ProjectCard from "./PorjectCard";
import Pagination from "../../common/Pagination";

function ProjectManagement() {
  const location = useLocation();
  const isSuperAdmin = location.pathname.startsWith("/superadmin");
  const {
    teams = [],
    projects = [],
    addProject,
    updateProject,
    fetchTeams,
    fetchProjects,
  } = useTeamProject();
  const { students = [] } = useStudents();

  useEffect(() => {
    if (fetchTeams) fetchTeams();
    if (fetchProjects) fetchProjects();
  }, [fetchTeams, fetchProjects]);

  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // --------------------------------
  // FORM DATA
  // --------------------------------
  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    startDate: "",
    deadline: "",
    batch: "",
    status: "pending",
    members: [],
  });

  // --------------------------------
  // TOTAL MEMBERS
  // --------------------------------
  const totalMembers = teams.reduce(
    (total, team) =>
      total +
      (team.members?.length || 0) +
      (team.teamLead || team.lead ? 1 : 0),
    0
  );

  // --------------------------------
  // TOTAL LEADERS
  // --------------------------------
  const totalLeaders = teams.filter((team) =>
    Boolean(team.teamLead || team.lead)
  ).length;

  // --------------------------------
  // SEARCH PROJECTS
  // --------------------------------
  const filteredProjects = projects.filter((project) =>
    (project.name || project.projectName || project.title || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // --------------------------------
  // PAGINATION (4 Projects per Page)
  // --------------------------------
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / itemsPerPage));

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

  const currentProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --------------------------------
  // RESET FORM
  // --------------------------------
  const resetForm = () => {
    setFormData({
      projectName: "",
      description: "",
      startDate: "",
      deadline: "",
      batch: "",
      status: "pending",
      members: [],
    });
  };

  // --------------------------------
  // CREATE PROJECT
  // --------------------------------
  const handleCreate = () => {
    setEditingProject(null);
    resetForm();
    setShowForm(true);
  };

  // --------------------------------
  // EDIT PROJECT
  // --------------------------------
  const handleEdit = (project) => {
    setEditingProject(project);

    const selectedTeamId =
      project.teamId?._id ||
      project.teamId?.id ||
      (typeof project.teamId === "string" ? project.teamId : "") ||
      project.batch?._id ||
      project.batch?.id ||
      (typeof project.batch === "string" ? project.batch : "") ||
      project.batchId ||
      "";

    const selectedTeam = teams.find(
      (team) => String(team._id || team.id) === String(selectedTeamId)
    );

    setFormData({
      projectName: project.projectName || project.name || "",
      description: project.description || "",
      startDate: project.startDate
        ? String(project.startDate).slice(0, 10)
        : "",
      deadline: project.deadline ? String(project.deadline).slice(0, 10) : "",
      batch: selectedTeamId,
      status: project.status || "pending",
      members: selectedTeam?.members || project.members || [],
    });

    setShowForm(true);
  };

  // --------------------------------
  // CLOSE FORM
  // --------------------------------
  const closeForm = () => {
    setShowForm(false);
    setEditingProject(null);
    resetForm();
    setCurrentPage(1);
  };

  // --------------------------------
  // HANDLE INPUT CHANGE
  // --------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "batch") {
      const selectedTeam = teams.find(
        (team) => String(team._id || team.id) === String(value)
      );

      setFormData({
        ...formData,
        batch: value,
        members: selectedTeam?.members || [],
      });

      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // --------------------------------
  // SUBMIT PROJECT
  // --------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.projectName.trim() ||
      !formData.description.trim() ||
      !formData.startDate ||
      !formData.deadline ||
      !formData.batch
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (new Date(formData.deadline) < new Date(formData.startDate)) {
      alert("Deadline must be after start date");
      return;
    }

    const projectData = {
      projectName: formData.projectName,
      name: formData.projectName,
      description: formData.description,
      startDate: formData.startDate,
      deadline: formData.deadline,
      batch: formData.batch,
      teamId: formData.batch,
      status: formData.status,
      members: formData.members,
    };

    setSubmitting(true);
    try {
      if (editingProject) {
        const projectId = editingProject.id || editingProject._id;
        await updateProject(projectId, projectData);
      } else {
        await addProject(projectData);
      }
      closeForm();
    } catch (err) {
      console.error("Project save error:", err);
      alert(
        err?.response?.data?.message || err?.message || "Failed to save project."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/60 p-3 sm:p-6">
      {/* Page Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-1">
          <span>{isSuperAdmin ? "Super Admin" : "Admin"}</span>
          <span>›</span>
          <span className="font-semibold text-gray-800">Project Management</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Project Management
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Create, track milestones, and manage capstone deliverables across teams.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center justify-center gap-2 bg-[#0476b9] hover:bg-[#03669f] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer shadow-sm shrink-0 self-start sm:self-auto"
          >
            <FiPlus size={16} />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar + Search */}
      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs p-4 sm:p-5 mb-6">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* KPI Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="bg-blue-50/70 border border-blue-100/90 rounded-xl p-3 min-w-[90px]">
              <div className="flex items-center gap-1.5 text-[#0476b9]">
                <FiFolder size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Projects
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#0476b9] mt-0.5">
                {projects.length}
              </p>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-100/90 rounded-xl p-3 min-w-[90px]">
              <div className="flex items-center gap-1.5 text-emerald-600">
                <FiLayers size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Teams
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-0.5">
                {teams.length}
              </p>
            </div>

            <div className="bg-purple-50/70 border border-purple-100/90 rounded-xl p-3 min-w-[90px]">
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

            <div className="bg-amber-50/70 border border-amber-100/90 rounded-xl p-3 min-w-[90px]">
              <div className="flex items-center gap-1.5 text-amber-600">
                <FiUsers size={15} />
                <span className="text-[11px] font-semibold text-gray-500">
                  Members
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-0.5">
                {totalMembers}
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
              placeholder="Search projects..."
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

      {/* PROJECT CARDS CONTAINER */}
      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs p-5">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900">
              {search.trim() ? "Search Results" : "All Projects"}
            </h2>
            <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">
              {filteredProjects.length}
            </span>
          </div>

          <span className="text-xs text-gray-400 font-medium hidden sm:inline">
            Showing 4 projects per page
          </span>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-12 text-center my-2">
            <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-3 border border-blue-100">
              <FiFolder size={26} />
            </div>

            <h2 className="text-base font-bold text-gray-800">
              {search ? "No Projects Found" : "No Projects Yet"}
            </h2>

            <p className="text-gray-500 text-xs mt-1 max-w-sm mx-auto">
              {search
                ? `No projects matched "${search}". Try searching with a different keyword.`
                : "Create your first project to assign deliverables and track team progress."}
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
                + Create First Project
              </button>
            )}
          </div>
        ) : (
          <>
            {/* GRID OF 4 PER PAGE */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4.5">
              {currentProjects.map((project) => {
                const projectTeamId =
                  project.teamId?._id ||
                  project.teamId?.id ||
                  (typeof project.teamId === "string" ? project.teamId : null) ||
                  project.batch?._id ||
                  project.batch?.id ||
                  (typeof project.batch === "string" ? project.batch : null) ||
                  project.batchId;

                const team =
                  teams.find(
                    (t) => String(t._id || t.id) === String(projectTeamId)
                  ) ||
                  (project.teamId && typeof project.teamId === "object"
                    ? project.teamId
                    : null);

                return (
                  <ProjectCard
                    key={project._id || project.id}
                    project={project}
                    team={team}
                    onEdit={handleEdit}
                  />
                );
              })}
            </div>

            {/* PAGINATION */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProjects.length}
              itemsPerPage={itemsPerPage}
              onPageChange={(page) => setCurrentPage(page)}
              className="mt-6"
            />
          </>
        )}
      </div>

      {/* CREATE / EDIT PROJECT MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {editingProject
                    ? "Update project specifications and assigned team squad."
                    : "Configure a new capstone or module project for your teams."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer text-xl"
              >
                ×
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleChange}
                  placeholder="e.g. AI-Powered Healthcare Portal"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Detailed description of deliverables, user stories, and requirements..."
                  rows="3"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Deadline *
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Assigned Team *
                  </label>
                  <select
                    name="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                    required
                  >
                    <option value="">Select Team</option>
                    {teams.map((team) => (
                      <option key={team._id || team.id} value={team._id || team.id}>
                        {team.teamName || team.name || `Team ${team._id || team.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#0476b9] focus:ring-1 focus:ring-[#0476b9]"
                  >
                    <option value="pending">Pending</option>
                    <option value="in progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Members Preview */}
              {formData.batch &&
                (() => {
                  const selectedTeam = teams.find(
                    (t) => String(t._id || t.id) === String(formData.batch)
                  );

                  const list = [];
                  if (selectedTeam?.teamLead) {
                    list.push({
                      raw: selectedTeam.teamLead,
                      isLead: true,
                    });
                  }
                  if (Array.isArray(selectedTeam?.members)) {
                    selectedTeam.members.forEach((m) => {
                      const mId = String(m._id || m.id || m);
                      const leadId = String(
                        selectedTeam.teamLead?._id ||
                          selectedTeam.teamLead?.id ||
                          selectedTeam.teamLead ||
                          ""
                      );
                      if (mId !== leadId) {
                        list.push({ raw: m, isLead: false });
                      }
                    });
                  }

                  const resolveMember = (item) => {
                    const raw = item.raw;
                    if (typeof raw === "object" && (raw.firstName || raw.name)) {
                      const name = raw.firstName
                        ? `${raw.firstName} ${raw.lastName || ""}`.trim()
                        : raw.name;
                      const roll = raw.rollNumber || raw.rollNo || raw.email || "";
                      return { name, roll };
                    }
                    const rawId = String(raw?._id || raw?.id || raw);
                    const found = students.find((s) => String(s._id || s.id) === rawId);
                    if (found) {
                      const name = found.firstName
                        ? `${found.firstName} ${found.lastName || ""}`.trim()
                        : found.name;
                      const roll = found.rollNumber || found.rollNo || found.email || "";
                      return { name, roll };
                    }
                    return { name: "Team Member", roll: "" };
                  };

                  return (
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Squad Members
                        </label>
                        <span className="text-xs text-gray-500 font-bold">
                          {list.length} Members
                        </span>
                      </div>

                      <div className="border border-gray-200 rounded-xl bg-gray-50/70 p-3 max-h-40 overflow-y-auto">
                        {list.length > 0 ? (
                          <div className="space-y-2">
                            {list.map((item, idx) => {
                              const { name, roll } = resolveMember(item);
                              return (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div
                                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                                        item.isLead
                                          ? "bg-blue-600 text-white"
                                          : "bg-gray-100 text-[#0476b9]"
                                      }`}
                                    >
                                      {name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-xs font-bold text-gray-800 truncate block">
                                        {name}
                                      </span>
                                      {roll && (
                                        <span className="text-[10px] text-gray-400 block truncate font-mono">
                                          {roll}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      item.isLead
                                        ? "bg-blue-50 text-blue-700 border border-blue-100"
                                        : "bg-gray-100 text-gray-500"
                                    }`}
                                  >
                                    {item.isLead ? "Team Lead" : "Member"}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 py-1 text-center">
                            No members assigned to this team yet.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-700 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 bg-[#0476b9] hover:bg-[#03669f] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <FiLoader size={15} className="animate-spin" />
                      <span>{editingProject ? "Updating..." : "Creating..."}</span>
                    </>
                  ) : (
                    <span>{editingProject ? "Update Project" : "Create Project"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectManagement;
