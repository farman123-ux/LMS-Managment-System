import React, { useState, useEffect } from "react";
import {
  FiFolder,
  FiUserCheck,
  FiUsers,
  FiCalendar,
  FiX,
  FiArrowRight,
  FiClock,
  FiLayers,
} from "react-icons/fi";
import { useTeamProject } from "../../context/TeamProjectContext";
import { useStudent } from "../../context/AcademicContext";
import { useAuth } from "../../context/AuthContext";
import { PageSkeleton } from "../../components/common/Skeleton";
import Pagination from "../../components/common/Pagination";

function MyProjects() {
  const { user } = useAuth();
  const {
    projects = [],
    teams = [],
    projectsLoading,
    teamsLoading,
    fetchProjects,
    fetchTeams,
  } = useTeamProject();
  const { students = [], fetchStudents } = useStudent();

  // ================= DATA FETCH ON MOUNT =================
  useEffect(() => {
    if (fetchProjects) fetchProjects();
    if (fetchTeams) fetchTeams();
    if (fetchStudents) fetchStudents();
  }, [fetchProjects, fetchTeams, fetchStudents]);

  const studentId = String(user?._id || user?.id || "");
  const studentRoll = String(
    user?.rollNumber || user?.rollNo || ""
  ).toLowerCase();
  const studentEmail = String(user?.email || "").toLowerCase();
  const studentName = String(
    user?.firstName
      ? `${user.firstName} ${user.lastName || ""}`
      : user?.name || ""
  )
    .trim()
    .toLowerCase();

  // Helper to resolve student name
  const resolveStudentName = (raw) => {
    if (!raw) return "Unassigned";
    if (typeof raw === "object" && raw) {
      const fullName = `${raw.firstName || ""} ${raw.lastName || ""}`.trim();
      if (fullName) return fullName;
      if (raw.name) return raw.name;
      if (raw.email) return raw.email;
    }
    const rawId = String(raw?._id || raw?.id || raw || "");
    const found = students.find((s) => String(s._id || s.id) === rawId);
    if (found) {
      const fullName =
        `${found.firstName || ""} ${found.lastName || ""}`.trim();
      if (fullName) return fullName;
      return found.name || found.email || "Team Lead";
    }
    if (
      typeof raw === "string" &&
      raw.length > 2 &&
      !raw.match(/^[0-9a-fA-F]{24}$/)
    ) {
      return raw;
    }
    return "Team Lead Assigned";
  };

  // Find teams the student is part of
  const studentTeams = teams.filter((team) => {
    if (!studentId && !studentRoll && !studentEmail && !studentName) return false;

    const rawLead = team.teamLead || team.lead || team.teamLeadId;
    const leadId = String(rawLead?._id || rawLead?.id || rawLead || "");
    const leadRoll = String(
      rawLead?.rollNumber || rawLead?.rollNo || ""
    ).toLowerCase();
    const leadEmail = String(rawLead?.email || "").toLowerCase();
    const leadName = String(
      rawLead?.firstName
        ? `${rawLead.firstName} ${rawLead.lastName || ""}`
        : rawLead?.name || rawLead || ""
    )
      .trim()
      .toLowerCase();

    if (studentId && leadId && leadId === studentId) return true;
    if (studentRoll && leadRoll && leadRoll === studentRoll) return true;
    if (studentEmail && leadEmail && leadEmail === studentEmail) return true;
    if (
      studentName &&
      leadName &&
      (leadName === studentName || leadName.includes(studentName))
    )
      return true;

    if (Array.isArray(team.members)) {
      return team.members.some((m) => {
        const mId = String(m?._id || m?.id || m?.studentId || m || "");
        const mRoll = String(m?.rollNumber || m?.rollNo || "").toLowerCase();
        const mEmail = String(m?.email || "").toLowerCase();
        const mName = String(
          m?.firstName
            ? `${m.firstName} ${m.lastName || ""}`
            : m?.name || m || ""
        )
          .trim()
          .toLowerCase();

        return (
          (studentId && mId && mId === studentId) ||
          (studentRoll && mRoll && mRoll === studentRoll) ||
          (studentEmail && mEmail && mEmail === studentEmail) ||
          (studentName &&
            mName &&
            (mName === studentName || mName.includes(studentName)))
        );
      });
    }
    return false;
  });

  const studentTeamIds = new Set(
    studentTeams.map((t) => String(t._id || t.id))
  );

  // Filter projects belonging to student's team
  const myAssignedProjects = projects.filter((project) => {
    const projTeamId = String(
      project.teamId?._id ||
        project.teamId?.id ||
        (typeof project.teamId === "string" ? project.teamId : "") ||
        project.team?._id ||
        project.team?.id ||
        (typeof project.team === "string" ? project.team : "") ||
        ""
    );
    return projTeamId && studentTeamIds.has(projTeamId);
  });

  const studentProjects = myAssignedProjects;

  const getBatchName = (b) => {
    if (!b) return "Cohort 1";
    if (typeof b === "object") return b.batchName || b.name || "Cohort 1";
    return String(b);
  };

  const studentBatch = getBatchName(students[0]?.batch);

  // Calculate project progress from status
  const calculateProgress = (status, customProgress) => {
    const s = String(status || "")
      .toLowerCase()
      .trim();

    if (s === "pending") return 0;
    if (s === "completed") return 100;

    if (s === "in progress" || s === "inprogress") {
      return customProgress !== undefined ? Number(customProgress) : 55;
    }

    return customProgress !== undefined ? Number(customProgress) : 50;
  };

  // Prepare project data
  const displayList = studentProjects.map((project) => {
    const projTeamId = String(
      project.teamId?._id ||
        project.teamId?.id ||
        (typeof project.teamId === "string" ? project.teamId : null) ||
        project.team?._id ||
        project.team?.id ||
        (typeof project.team === "string" ? project.team : null) ||
        (typeof project.batch === "object"
          ? project.batch?._id
          : project.batch) ||
        project.batchId ||
        ""
    );

    const team =
      teams.find((t) => String(t.id || t._id) === projTeamId) ||
      (typeof project.teamId === "object" ? project.teamId : null) ||
      (typeof project.team === "object" ? project.team : null);

    const status = project.status || "In Progress";
    const rawLeader = team?.teamLead || team?.lead || team?.teamLeadId;

    return {
      id: project.id || project._id,
      title:
        project.name ||
        project.projectName ||
        project.title ||
        "Untitled Project",
      description: project.description || "",
      batch: getBatchName(
        project.batch || project.category || team?.batch || studentBatch
      ),
      status,
      progress: calculateProgress(status, project.progress),
      teamName: team?.teamName || team?.name || "No Team Assigned",
      startDate: project.startDate || "",
      deadline: project.deadline || "",
      leader: resolveStudentName(rawLeader),
      members: Array.isArray(team?.members)
        ? team.members
        : Array.isArray(project.members)
        ? project.members
        : [],
    };
  });

  // --------------------------------
  // PAGINATION (4 Projects per Page)
  // --------------------------------
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(displayList.length / itemsPerPage));

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const currentProjects = displayList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --------------------------------
  // PROJECT DETAIL MODAL
  // --------------------------------
  const [selectedProject, setSelectedProject] = useState(null);

  const openDetails = (project) => {
    setSelectedProject(project);
  };

  const closeDetails = () => {
    setSelectedProject(null);
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (projectsLoading && displayList.length === 0) {
    return <PageSkeleton hasStats={false} viewType="cards" cardCount={4} />;
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-1">
          <span>Student Portal</span>
          <span>›</span>
          <span className="font-semibold text-gray-800">My Projects</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Projects & Deliverables
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Assigned capstone projects, milestones, deadlines, and team progress.
            </p>
          </div>

          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl border border-blue-200 font-bold self-start sm:self-auto shadow-2xs">
            {displayList.length} Active {displayList.length === 1 ? "Project" : "Projects"}
          </span>
        </div>
      </div>

      {/* NO PROJECTS */}
      {displayList.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-500 text-sm shadow-xs">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-3 border border-blue-100">
            <FiFolder size={26} />
          </div>

          <h3 className="text-base font-bold text-gray-800">
            No Assigned Projects Found
          </h3>

          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            You are not currently linked to an active capstone project team. Once your mentor creates project assignments, they will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">
                Your Assigned Projects
              </h2>
              <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">
                {displayList.length}
              </span>
            </div>

            <span className="text-xs text-gray-400 font-medium hidden sm:inline">
              Showing 4 projects per page
            </span>
          </div>

          {/* PROJECT CARDS (4 Per Page) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4.5">
            {currentProjects.map((project) => {
              const isCompleted =
                String(project.status).toLowerCase() === "completed";
              const isInProgress =
                String(project.status).toLowerCase() === "in progress" ||
                String(project.status).toLowerCase() === "inprogress";

              return (
                <div
                  key={project.id}
                  className="group bg-white border border-gray-200/90 hover:border-blue-300 rounded-2xl p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full relative overflow-hidden"
                >
                  {/* Top Status Accent Line */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                      isCompleted
                        ? "bg-linear-to-r from-emerald-400 to-teal-500"
                        : isInProgress
                        ? "bg-linear-to-r from-blue-500 to-cyan-400"
                        : "bg-linear-to-r from-amber-400 to-orange-400"
                    }`}
                  />

                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base shrink-0 shadow-2xs ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : isInProgress
                              ? "bg-blue-50 text-blue-600 border border-blue-100"
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}
                        >
                          <FiFolder size={18} />
                        </div>

                        <div className="min-w-0">
                          <h3
                            className="text-base font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors"
                            title={project.title}
                          >
                            {project.title}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                            <FiLayers size={10} className="text-gray-400" />
                            {project.batch}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap border shrink-0 ${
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
                        {project.status}
                      </span>
                    </div>

                    {/* Description */}
                    {project.description && (
                      <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    )}

                    {/* Team & Lead Banner */}
                    <div className="mt-3.5 p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                          Squad
                        </span>
                        <span className="font-bold text-gray-800 text-xs truncate max-w-[130px]">
                          {project.teamName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                          Leader
                        </span>
                        <span className="font-semibold text-blue-600 text-xs truncate max-w-[130px]">
                          {project.leader}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3.5">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[11px] font-semibold text-gray-500">
                          Completion
                        </span>
                        <span className="text-xs font-extrabold text-gray-800">
                          {project.progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isCompleted
                              ? "bg-emerald-500"
                              : isInProgress
                              ? "bg-[#0476b9]"
                              : "bg-gray-300"
                          }`}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-gray-100">
                      <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-2">
                        <div className="flex items-center gap-1 text-gray-400 text-[10px] font-semibold">
                          <FiCalendar size={11} />
                          <span>START</span>
                        </div>
                        <p className="text-xs font-bold text-gray-800 mt-0.5 truncate">
                          {formatDate(project.startDate)}
                        </p>
                      </div>

                      <div className="bg-red-50/50 border border-red-100 rounded-xl p-2">
                        <div className="flex items-center gap-1 text-red-500 text-[10px] font-semibold">
                          <FiClock size={11} />
                          <span>DEADLINE</span>
                        </div>
                        <p className="text-xs font-bold text-red-700 mt-0.5 truncate">
                          {formatDate(project.deadline)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* View Details Button */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => openDetails(project)}
                      className="w-full flex items-center justify-center gap-1.5 bg-[#0476b9] hover:bg-[#03669f] text-white py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-xs group/btn"
                    >
                      <span>View Specifications</span>
                      <FiArrowRight
                        size={13}
                        className="group-hover/btn:translate-x-0.5 transition-transform"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PAGINATION */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={displayList.length}
            itemsPerPage={itemsPerPage}
            onPageChange={(page) => setCurrentPage(page)}
            className="mt-6"
          />
        </div>
      )}

      {/* PROJECT DETAIL MODAL */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <FiFolder size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {selectedProject.title}
                  </h2>
                  <p className="text-xs text-gray-500">Project Deliverables</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-gray-100 transition cursor-pointer"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Description
                </p>
                <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                  {selectedProject.description || "No description provided."}
                </p>
              </div>

              {/* Team Information */}
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">
                    Assigned Squad
                  </span>
                  <span className="text-xs font-extrabold text-blue-700">
                    {selectedProject.teamName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">
                    Team Leader
                  </span>
                  <span className="text-xs font-bold text-gray-800">
                    {selectedProject.leader}
                  </span>
                </div>
              </div>

              {/* Team Members List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Squad Members
                  </span>
                  <span className="text-xs text-gray-400 font-bold">
                    {selectedProject.members.length} Members
                  </span>
                </div>

                {selectedProject.members.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-100 rounded-xl p-2 bg-gray-50/50">
                    {selectedProject.members.map((member, index) => {
                      const memberName =
                        typeof member === "object"
                          ? member.firstName
                            ? `${member.firstName} ${member.lastName || ""}`.trim()
                            : member.name || member.rollNumber || member.email || "Member"
                          : String(member);
                      const memberRoll =
                        typeof member === "object"
                          ? member.rollNumber || member.rollNo || ""
                          : "";

                      return (
                        <div
                          key={member.id || member._id || index}
                          className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-lg p-2.5"
                        >
                          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                            {memberName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-gray-800 truncate">
                              {memberName}
                            </p>
                            {memberRoll && (
                              <p className="text-[10px] text-gray-400 font-mono">
                                Roll: {memberRoll}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 py-1">
                    No members assigned yet.
                  </p>
                )}
              </div>

              {/* Timeline Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs font-semibold">
                    <FiCalendar size={13} />
                    <span>Start Date</span>
                  </div>
                  <p className="text-xs font-bold text-gray-800 mt-1">
                    {formatDate(selectedProject.startDate)}
                  </p>
                </div>

                <div className="border border-red-100 rounded-xl p-3 bg-red-50/50">
                  <div className="flex items-center gap-1.5 text-red-500 text-xs font-semibold">
                    <FiClock size={13} />
                    <span>Deadline</span>
                  </div>
                  <p className="text-xs font-bold text-red-700 mt-1">
                    {formatDate(selectedProject.deadline)}
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-500">Overall Progress</span>
                  <span className="font-extrabold text-gray-800">
                    {selectedProject.progress}%
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${selectedProject.progress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Close Button */}
            <div className="p-4 border-t border-gray-100">
              <button
                type="button"
                onClick={closeDetails}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyProjects;
