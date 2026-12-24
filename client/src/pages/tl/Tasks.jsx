import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { userService } from "../../services/userService.js";
import Avatar from "../../components/ui/Avatar.jsx";

function Tasks() {
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        employee: "",
        allocatedHours: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPageData = async () => {
            try {
                const projectResponse = await projectService.getAllProjects();
                const userResponse = await userService.getAllUsers();

                setProjects(projectResponse.projects);
                setEmployees(userResponse.users);

                if (projectResponse.projects.length > 0) {
                    setSelectedProject(projectResponse.projects[0]._id);
                }
            } catch (error) {
                setError(error.message || "Failed to load task page.");
            } finally {
                setLoading(false);
            }
        };

        loadPageData();
    }, []);

    useEffect(() => {
        if (!selectedProject) {
            return;
        }

        const loadTasks = async () => {
            try {
                const response = await taskService.getTasksByProject(selectedProject);
                setTasks(response.tasks);
            } catch (error) {
                setError(error.message || "Failed to load project tasks.");
            }
        };

        loadTasks();
    }, [selectedProject]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            await taskService.createTask({
                ...formData,
                project: selectedProject,
                allocatedHours: Number(formData.allocatedHours)
            });

            const response = await taskService.getTasksByProject(selectedProject);
            setTasks(response.tasks);
            setFormData({
                title: "",
                description: "",
                employee: "",
                allocatedHours: ""
            });
        } catch (error) {
            setError(error.message || "Failed to assign task.");
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (task, newStatus) => {
        try {
            const response = await taskService.updateTask(task._id, {
                status: newStatus
            });

            setTasks((previousTasks) =>
                previousTasks.map((item) =>
                    item._id === task._id
                        ? { ...item, status: response.task.status }
                        : item
                )
            );
        } catch (error) {
            setError(error.message || "Failed to update task status.");
        }
    };

    const handleDeactivate = async (task) => {
        const confirmed = window.confirm(
            `Deactivate the task "${task.title}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await taskService.deleteTask(task._id);
            setTasks((previousTasks) =>
                previousTasks.filter((item) => item._id !== task._id)
            );
        } catch (error) {
            setError(error.message || "Failed to deactivate task.");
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

    const project = projects.find((item) => item._id === selectedProject);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Tasks
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Assign tasks to employees on your projects.
                </p>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                </div>
            )}

            {projects.length === 0 ? (
                <div className="tms-card p-10 text-center text-sm text-slate-500">
                    No projects are assigned to you yet.
                </div>
            ) : (
                <>
                    <div className="tms-card p-5">
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Active Project Workspace
                        </label>
                        <select
                            value={selectedProject}
                            onChange={(event) => setSelectedProject(event.target.value)}
                            className="tms-input max-w-lg"
                        >
                            {projects.map((item) => (
                                <option key={item._id} value={item._id}>
                                    {item.name} ({item.status})
                                </option>
                            ))}
                        </select>
                    </div>

                    {project && ["Accepted", "Active"].includes(project.status) ? (
                        <form
                            onSubmit={handleSubmit}
                            className="tms-card space-y-4 p-6"
                        >
                            <h2 className="text-lg font-bold text-slate-900">
                                Assign a New Task
                            </h2>

                            <div className="grid gap-4 md:grid-cols-2">
                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Task title"
                                    required
                                    className="tms-input"
                                />

                                <select
                                    name="employee"
                                    value={formData.employee}
                                    onChange={handleChange}
                                    required
                                    className="tms-input"
                                >
                                    <option value="">Choose an employee</option>
                                    {employees
                                        .filter((employee) => employee.isActive)
                                        .map((employee) => (
                                            <option key={employee._id} value={employee._id}>
                                                {employee.name}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe the task deliverables"
                                rows="3"
                                required
                                className="tms-input"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <input
                                    type="number"
                                    name="allocatedHours"
                                    value={formData.allocatedHours}
                                    onChange={handleChange}
                                    min="1"
                                    step="any"
                                    placeholder="Allocated hours"
                                    required
                                    className="tms-input tms-tabular max-w-xs"
                                />

                                <button disabled={saving} className="tms-btn-primary">
                                    {saving ? "Assigning..." : "Assign Task"}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                            Tasks can be assigned after the project is accepted or active.
                        </div>
                    )}

                    <div className="tms-card overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                            <h2 className="text-base font-bold text-slate-900">
                                Project Tasks
                            </h2>
                            <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                {tasks.length} total
                            </span>
                        </div>

                        {tasks.length === 0 ? (
                            <p className="p-10 text-center text-sm text-slate-500">
                                No tasks have been assigned yet.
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
                                            <th className="px-6 py-3.5">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {tasks.map((task) => (
                                            <tr key={task._id} className="transition-colors hover:bg-slate-50/80">
                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-slate-900">
                                                        {task.title}
                                                    </p>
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
                                                    <select
                                                        value={task.status}
                                                        onChange={(event) =>
                                                            handleStatusChange(task, event.target.value)
                                                        }
                                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                                                    >
                                                        <option value="Assigned">Assigned</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => handleDeactivate(task)}
                                                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                                    >
                                                        Deactivate
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default Tasks;
