import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function ProjectDetails() {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(true);
    const [tasksError, setTasksError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await projectService.getProjectById(projectId);
                setProject(response.project);
            } catch (error) {
                setError(error.message || "Failed to fetch project details.");
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [projectId]);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await taskService.getTasksByProject(projectId);
                setTasks(response.tasks);
            } catch (error) {
                setTasksError(error.message || "Failed to fetch project tasks.");
            } finally {
                setTasksLoading(false);
            }
        };

        fetchTasks();
    }, [projectId]);

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="h-10 w-36 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="grid gap-5 md:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-4">
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                    {error}
                </div>
                <button
                    onClick={() => navigate("/tl/projects")}
                    className="tms-btn-secondary"
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    if (!project) {
        return <p className="text-slate-500">Project not found.</p>;
    }

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate("/tl/projects")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                <span>Back to Projects</span>
            </button>

            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {project.name}
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    {project.description || "No description provided."}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status</p>
                    <div className="mt-2.5">
                        <StatusBadge status={project.status} />
                    </div>
                </div>

                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Estimated Hours</p>
                    <p className="tms-tabular mt-2 text-xl font-bold text-slate-900">
                        {project.estimatedHours} hours
                    </p>
                </div>

                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Manager</p>
                    <p className="mt-2 text-lg font-bold text-slate-900">
                        {project.manager?.name || "Not available"}
                    </p>
                </div>

                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Team Lead</p>
                    <p className="mt-2 text-lg font-bold text-slate-900">
                        {project.teamLead?.name || "Not available"}
                    </p>
                </div>

                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Start Date</p>
                    <p className="tms-tabular mt-2 text-lg font-bold text-slate-900">
                        {new Date(project.startDate).toLocaleDateString()}
                    </p>
                </div>

                <div className="tms-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">End Date</p>
                    <p className="tms-tabular mt-2 text-lg font-bold text-slate-900">
                        {new Date(project.endDate).toLocaleDateString()}
                    </p>
                </div>
            </div>

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-bold text-slate-900">
                        Project Tasks
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {tasks.length} total
                    </span>
                </div>

                {tasksLoading ? (
                    <p className="p-6 text-sm text-slate-500">Loading tasks...</p>
                ) : tasksError ? (
                    <p className="p-6 text-sm text-rose-600">{tasksError}</p>
                ) : tasks.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">
                        No tasks have been assigned to this project yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Task</th>
                                    <th className="px-6 py-3.5">Employee</th>
                                    <th className="px-6 py-3.5">Hours</th>
                                    <th className="px-6 py-3.5">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {tasks.map((task) => (
                                    <tr key={task._id} className="transition-colors hover:bg-slate-50/80">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-900">{task.title}</p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {task.description}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4">
                                            {task.employee ? (
                                                <div className="flex items-center gap-2.5">
                                                    <Avatar name={task.employee.name} size="sm" />
                                                    <span className="font-medium text-slate-700">
                                                        {task.employee.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400">Not available</span>
                                            )}
                                        </td>

                                        <td className="tms-tabular px-6 py-4 font-medium text-slate-600">
                                            {task.allocatedHours} hrs
                                        </td>

                                        <td className="px-6 py-4">
                                            <StatusBadge status={task.status} />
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

export default ProjectDetails;
