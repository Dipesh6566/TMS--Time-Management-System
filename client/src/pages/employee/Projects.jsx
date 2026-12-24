import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function EmployeeProjects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await projectService.getAllProjects();
                setProjects(response.projects);
            } catch (error) {
                setError(error.message || "Failed to load projects.");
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
                <div className="grid gap-5 md:grid-cols-2">
                    <div className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
                    <div className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
                </div>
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
                    Projects with tasks assigned to you.
                </p>
            </div>

            {projects.length === 0 ? (
                <div className="tms-card p-12 text-center text-sm text-slate-500">
                    You do not have any assigned projects yet.
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="tms-card tms-card-interactive flex flex-col justify-between p-6"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="text-lg font-bold text-slate-900">
                                        {project.name}
                                    </h2>
                                    <StatusBadge status={project.status} />
                                </div>

                                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                                    {project.description || "No description provided."}
                                </p>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    {project.teamLead ? (
                                        <>
                                            <Avatar name={project.teamLead.name} size="sm" />
                                            <span className="font-medium text-slate-700">
                                                TL: {project.teamLead.name}
                                            </span>
                                        </>
                                    ) : (
                                        <span>TL: Not available</span>
                                    )}
                                </div>

                                <span className="tms-tabular font-medium text-slate-500">
                                    {new Date(project.startDate).toLocaleDateString()} –{" "}
                                    {new Date(project.endDate).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default EmployeeProjects;
