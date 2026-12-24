import { useEffect, useState } from "react";
import CreateProjectForm from "../../components/projects/CreateProjectForm.jsx";
import AssignTeamLead from "../../components/projects/AssignTeamLead.jsx";
import { projectService } from "../../services/projectService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

const STATUS_TRANSITIONS = {
    Pending: ["Accepted"],
    Accepted: ["Active"],
    Active: ["On Hold", "Completed"],
    "On Hold": ["Active"],
    Completed: []
};

const STATUS_BUTTON_LABELS = {
    Accepted: "Accept",
    Active: "Activate",
    "On Hold": "Put On Hold",
    Completed: "Complete"
};

const STATUS_BUTTON_STYLES = {
    Accepted: "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100",
    Active: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
    "On Hold": "border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100",
    Completed: "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
};

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusError, setStatusError] = useState("");
    const [updatingProjectId, setUpdatingProjectId] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await projectService.getAllProjects();
                setProjects(response.projects);
            } catch (error) {
                setError(error.message || "Failed to fetch projects!");
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const handleProjectCreated = (newProject) => {
        setProjects((prevProjects) => [newProject, ...prevProjects]);
        setShowCreateForm(false);
    };

    const handleTeamLeadAssigned = (updatedProject) => {
        setProjects((prevProjects) =>
            prevProjects.map((project) =>
                project._id === updatedProject._id ? updatedProject : project
            )
        );
        setSelectedProject(null);
    };

    const handleStatusChange = async (projectId, newStatus) => {
        try {
            setStatusError("");
            setUpdatingProjectId(projectId);

            const response = await projectService.updateProjectStatus(
                projectId,
                newStatus
            );

            setProjects((prevProjects) =>
                prevProjects.map((project) =>
                    project._id === response.project._id
                        ? response.project
                        : project
                )
            );
        } catch (error) {
            setStatusError(error.message || "Failed to update project status.");
        } finally {
            setUpdatingProjectId(null);
        }
    };

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Projects
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage, assign Team Leads, and update project lifecycle statuses.
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    className="tms-btn-primary"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Create Project</span>
                </button>
            </div>

            {showCreateForm && (
                <CreateProjectForm
                    onProjectCreated={handleProjectCreated}
                    onCancel={() => setShowCreateForm(false)}
                />
            )}

            {selectedProject && (
                <AssignTeamLead
                    key={selectedProject._id}
                    project={selectedProject}
                    onAssigned={handleTeamLeadAssigned}
                    onCancel={() => setSelectedProject(null)}
                />
            )}

            {statusError && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    <span>{statusError}</span>
                    <button
                        type="button"
                        onClick={() => setStatusError("")}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-800"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-bold text-slate-900">
                        All Projects
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {projects.length} total
                    </span>
                </div>

                {projects.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">
                        <p className="font-medium text-slate-700">No projects found.</p>
                        <p className="mt-1 text-sm">
                            Create your first project to get started.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Project</th>
                                    <th className="px-6 py-3.5">Team Lead</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Est. Hours</th>
                                    <th className="px-6 py-3.5">Timeline</th>
                                    <th className="px-6 py-3.5">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {projects.map((project) => (
                                    <tr
                                        key={project._id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-900">
                                                {project.name}
                                            </p>
                                            {project.description && (
                                                <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                                                    {project.description}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            {project.teamLead ? (
                                                <div className="flex items-center gap-2.5">
                                                    <Avatar name={project.teamLead.name} size="sm" />
                                                    <span className="font-medium text-slate-700">
                                                        {project.teamLead.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-xs font-medium text-slate-400 italic">
                                                    Not Assigned
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <StatusBadge status={project.status} />
                                        </td>

                                        <td className="tms-tabular px-6 py-4 font-medium text-slate-600">
                                            {project.estimatedHours} hrs
                                        </td>

                                        <td className="tms-tabular px-6 py-4 text-xs text-slate-500">
                                            <div>{new Date(project.startDate).toLocaleDateString()}</div>
                                            <div className="text-slate-400">
                                                to {new Date(project.endDate).toLocaleDateString()}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {project.status !== "Completed" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedProject(project)}
                                                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                                    >
                                                        {project.teamLead ? "Change TL" : "Assign TL"}
                                                    </button>
                                                )}

                                                {(STATUS_TRANSITIONS[project.status] || []).map((nextStatus) => (
                                                    <button
                                                        key={nextStatus}
                                                        type="button"
                                                        disabled={updatingProjectId === project._id}
                                                        onClick={() => handleStatusChange(project._id, nextStatus)}
                                                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                                                            STATUS_BUTTON_STYLES[nextStatus] ||
                                                            "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                        }`}
                                                    >
                                                        {updatingProjectId === project._id
                                                            ? "Updating..."
                                                            : STATUS_BUTTON_LABELS[nextStatus]}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Projects;
