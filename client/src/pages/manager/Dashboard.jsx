import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext.jsx";
import { projectService } from "../../services/projectService.js";
import { userService } from "../../services/userService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function Dashboard() {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [teamLeads, setTeamLeads] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const projectResponse = await projectService.getAllProjects();
                setProjects(projectResponse.projects);

                const teamLeadResponse = await userService.getTeamLeads();
                setTeamLeads(teamLeadResponse.teamLeads);
            } catch (error) {
                setError(error.message || "Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-16 w-72 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
                    ))}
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

    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === "Active").length;
    const pendingProjects = projects.filter((p) => p.status === "Pending").length;
    const completedProjects = projects.filter((p) => p.status === "Completed").length;
    const onHoldProjects = projects.filter((p) => p.status === "On Hold").length;
    const totalTeamLeads = teamLeads.length;

    const statistics = [
        { title: "Total Projects", value: totalProjects, accent: "border-l-4 border-l-indigo-500", tag: "All managed" },
        { title: "Active Projects", value: activeProjects, accent: "border-l-4 border-l-emerald-500", tag: "In delivery" },
        { title: "Pending Projects", value: pendingProjects, accent: "border-l-4 border-l-amber-500", tag: "Needs approval" },
        { title: "Completed Projects", value: completedProjects, accent: "border-l-4 border-l-blue-500", tag: "Shipped" },
        { title: "On Hold Projects", value: onHoldProjects, accent: "border-l-4 border-l-orange-500", tag: "Paused" },
        { title: "Active Team Leads", value: totalTeamLeads, accent: "border-l-4 border-l-violet-500", tag: "Supervising" }
    ];

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Dashboard
                </h1>
                <p className="text-sm text-slate-500 sm:text-base">
                    Welcome back, <span className="font-semibold text-slate-700">{user.name}</span>. Here&apos;s your project overview.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statistics.map((item) => (
                    <div
                        key={item.title}
                        className={`tms-card tms-card-interactive p-6 ${item.accent}`}
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {item.title}
                            </p>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                {item.tag}
                            </span>
                        </div>
                        <h2 className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                            {item.value}
                        </h2>
                    </div>
                ))}
            </div>

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Projects Overview
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            All projects managed by you.
                        </p>
                    </div>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {projects.length} total
                    </span>
                </div>

                {projects.length === 0 ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                        No projects found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Project</th>
                                    <th className="px-6 py-3.5">Team Lead</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Estimated Hours</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {projects.map((project) => (
                                    <tr
                                        key={project._id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <td className="px-6 py-4 font-semibold text-slate-900">
                                            {project.name}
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
                                                <span className="text-slate-400 italic">Not Assigned</span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <StatusBadge status={project.status} />
                                        </td>

                                        <td className="tms-tabular px-6 py-4 font-medium text-slate-600">
                                            {project.estimatedHours} hrs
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

export default Dashboard;
