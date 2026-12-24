import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext.jsx";
import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { workBlogService } from "../../services/workBlogService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";

function EmployeeDashboard() {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const projectResponse = await projectService.getAllProjects();
                const taskResponse = await taskService.getTasksByEmployee(user._id);
                const blogResponse = await workBlogService.getAllBlogs();

                setProjects(projectResponse.projects);
                setTasks(taskResponse.tasks);
                setBlogs(blogResponse.blogs);
            } catch (error) {
                setError(error.message || "Failed to load dashboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user._id]);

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

    const openTasks = tasks.filter((task) => task.status !== "Completed").length;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Welcome, {user.name}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Here is an overview of your assigned projects, tasks, and work blogs.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="tms-card tms-card-interactive border-l-4 border-l-indigo-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        My Projects
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {projects.length}
                    </p>
                </div>

                <div className="tms-card tms-card-interactive border-l-4 border-l-amber-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Open Tasks
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {openTasks}
                    </p>
                </div>

                <div className="tms-card tms-card-interactive border-l-4 border-l-emerald-500 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Work Blogs
                    </p>
                    <p className="tms-tabular mt-3 text-3xl font-extrabold text-slate-900">
                        {blogs.length}
                    </p>
                </div>
            </div>

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-bold text-slate-900">My Tasks</h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {tasks.length} total
                    </span>
                </div>

                {tasks.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                        No tasks assigned yet.
                    </p>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {tasks.slice(0, 5).map((task) => (
                            <div
                                key={task._id}
                                className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/80"
                            >
                                <div>
                                    <p className="font-semibold text-slate-900">{task.title}</p>
                                    <p className="tms-tabular mt-0.5 text-xs text-slate-500">
                                        {task.allocatedHours} hrs allocated
                                    </p>
                                </div>
                                <StatusBadge status={task.status} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default EmployeeDashboard;
