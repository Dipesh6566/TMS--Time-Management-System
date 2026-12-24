import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { userService } from "../../services/userService.js";
import { workBlogService } from "../../services/workBlogService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";

function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const projectResponse = await projectService.getAllProjects();
                const employeeResponse = await userService.getAllUsers();
                const blogResponse = await workBlogService.getAllBlogs();

                setProjects(projectResponse.projects);
                setEmployees(employeeResponse.users);
                setBlogs(blogResponse.blogs);
            } catch (error) {
                setError(error.message || "Failed to load dashboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="grid gap-5 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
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

    const pendingBlogs = blogs.filter(
        (blog) => blog.status === "Submitted"
    ).length;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Team Lead Dashboard
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Overview of your assigned projects, team members, and pending reviews.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="tms-card tms-card-interactive border-l-4 border-l-indigo-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Assigned Projects
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {projects.length}
                    </p>
                </div>

                <div className="tms-card tms-card-interactive border-l-4 border-l-emerald-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Employees
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {employees.length}
                    </p>
                </div>

                <div className="tms-card tms-card-interactive border-l-4 border-l-amber-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Blogs to Review
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {pendingBlogs}
                    </p>
                </div>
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
                    <p className="p-8 text-center text-sm text-slate-500">
                        No projects are assigned to you.
                    </p>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {projects.map((project) => (
                            <div
                                key={project._id}
                                className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50/80"
                            >
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        {project.name}
                                    </p>
                                    <p className="tms-tabular mt-0.5 text-xs text-slate-500">
                                        {project.estimatedHours} hrs estimated
                                    </p>
                                </div>
                                <StatusBadge status={project.status} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
