import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext.jsx";
import { taskService } from "../../services/taskService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";

function EmployeeTasks() {
    const { user } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await taskService.getTasksByEmployee(user._id);
                setTasks(response.tasks);
            } catch (error) {
                setError(error.message || "Failed to load tasks.");
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, [user._id]);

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
                    My Tasks
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Tasks currently assigned to you across projects.
                </p>
            </div>

            {tasks.length === 0 ? (
                <div className="tms-card p-12 text-center text-sm text-slate-500">
                    No tasks assigned yet.
                </div>
            ) : (
                <div className="tms-card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <h2 className="text-base font-bold text-slate-900">
                            Assigned Tasks
                        </h2>
                        <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {tasks.length} total
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Task</th>
                                    <th className="px-6 py-3.5">Project</th>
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
                                        <td className="px-6 py-4 font-medium text-slate-700">
                                            {task.project?.name || "Project"}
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
                </div>
            )}
        </div>
    );
}

export default EmployeeTasks;
