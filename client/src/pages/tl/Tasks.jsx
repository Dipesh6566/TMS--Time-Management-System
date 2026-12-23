import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { userService } from "../../services/userService.js";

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

    // Load projects and employees when the page opens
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

    // Load tasks whenever the selected project changes
    useEffect(() => {
        if (!selectedProject) {
            return;
        }

        const loadTasks = async () => {
            try {
                const response =
                    await taskService.getTasksByProject(selectedProject);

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

            const response =
                await taskService.getTasksByProject(selectedProject);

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
        return <p>Loading tasks...</p>;
    }

    const project = projects.find(
        (item) => item._id === selectedProject
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">Tasks</h1>
                <p className="mt-1 text-gray-500">
                    Assign tasks to employees on your projects.
                </p>
            </div>

            {error && (
                <p className="rounded-lg bg-red-50 p-4 text-red-700">
                    {error}
                </p>
            )}

            {projects.length === 0 ? (
                <p className="rounded-xl border bg-white p-8 text-gray-500">
                    No projects are assigned to you yet.
                </p>
            ) : (
                <>
                    <div>
                        <label className="block text-sm font-medium">
                            Select project
                        </label>

                        <select
                            value={selectedProject}
                            onChange={(event) =>
                                setSelectedProject(event.target.value)
                            }
                            className="mt-2 w-full max-w-lg rounded-lg border bg-white px-4 py-3"
                        >
                            {projects.map((item) => (
                                <option key={item._id} value={item._id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {project &&
                        ["Accepted", "Active"].includes(project.status) ? (
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 rounded-xl border bg-white p-6"
                        >
                            <h2 className="text-xl font-semibold">
                                Assign a Task
                            </h2>

                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Task title"
                                required
                                className="w-full rounded-lg border px-4 py-3"
                            />

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe the task"
                                rows="3"
                                required
                                className="w-full rounded-lg border px-4 py-3"
                            />

                            <select
                                name="employee"
                                value={formData.employee}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border bg-white px-4 py-3"
                            >
                                <option value="">Choose an employee</option>

                                {employees
                                    .filter((employee) => employee.isActive)
                                    .map((employee) => (
                                        <option
                                            key={employee._id}
                                            value={employee._id}
                                        >
                                            {employee.name}
                                        </option>
                                    ))}
                            </select>

                            <input
                                type="number"
                                name="allocatedHours"
                                value={formData.allocatedHours}
                                onChange={handleChange}
                                min="1"
                                step="any"
                                placeholder="Allocated hours"
                                required
                                className="w-full rounded-lg border px-4 py-3"
                            />

                            <button
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
                            >
                                {saving ? "Assigning..." : "Assign Task"}
                            </button>
                        </form>
                    ) : (
                        <p className="rounded-lg bg-amber-50 p-4 text-amber-800">
                            Tasks can be assigned after the project is accepted
                            or active.
                        </p>
                    )}

                    <div className="overflow-hidden rounded-xl border bg-white">
                        <div className="border-b p-5">
                            <h2 className="font-semibold">
                                Project Tasks ({tasks.length})
                            </h2>
                        </div>

                        {tasks.length === 0 ? (
                            <p className="p-8 text-center text-gray-500">
                                No tasks have been assigned yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 text-sm text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">Task</th>
                                            <th className="px-5 py-4">Employee</th>
                                            <th className="px-5 py-4">Hours</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {tasks.map((task) => (
                                            <tr key={task._id}>
                                                <td className="px-5 py-4">
                                                    <p className="font-medium">
                                                        {task.title}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {task.description}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {task.employee?.name ||
                                                        "Not available"}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {task.allocatedHours}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <select
                                                        value={task.status}
                                                        onChange={(event) =>
                                                            handleStatusChange(task, event.target.value)
                                                        }
                                                        className="rounded border px-2 py-1"
                                                    >
                                                        <option value="Assigned">Assigned</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => handleDeactivate(task)}
                                                        className="text-red-600 hover:underline"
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