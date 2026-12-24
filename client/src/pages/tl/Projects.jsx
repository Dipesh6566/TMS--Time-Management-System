import { useEffect, useState } from "react";
import { projectService } from "../../services/projectService.js";
import { useNavigate } from "react-router-dom";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await projectService.getAllProjects();
                setProjects(response.projects);
            } catch (error) {
                setError(error.message || "Failed to fetch projects.");
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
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
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    My Projects
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    View and manage the projects assigned to you.
                </p>
            </div>

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-bold text-slate-900">
                        Assigned Projects
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {projects.length} total
                    </span>
                </div>

                {projects.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">
                        <p className="font-medium text-slate-700">No projects assigned yet.</p>
                        <p className="mt-1 text-sm">
                            Projects assigned to you will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Project</th>
                                    <th className="px-6 py-3.5">Manager</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Est. Hours</th>
                                    <th className="px-6 py-3.5">Timeline</th>
                                    <th className="px-6 py-3.5">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {projects.map((project) => (
                                    <tr key={project._id} className="transition-colors hover:bg-slate-50/80">
                                        <td className="px-6 py-4 font-semibold text-slate-900">
                                            {project.name}
                                        </td>

                                        <td className="px-6 py-4">
                                            {project.manager ? (
                                                <div className="flex items-center gap-2.5">
                                                    <Avatar name={project.manager.name} size="sm" />
                                                    <span className="font-medium text-slate-700">
                                                        {project.manager.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400">Not Available</span>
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
                                            <button
                                                onClick={() => navigate(`/tl/projects/${project._id}`)}
                                                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                            >
                                                View Details
                                            </button>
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
