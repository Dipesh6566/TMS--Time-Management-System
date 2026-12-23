import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";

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
        return <p>Loading project details...</p>;
    }

    if (error) {
        return (
            <div>
                <p className="text-red-600">{error}</p>

                <button
                    onClick={() => navigate("/tl/projects")}
                    className="mt-4 text-blue-600 hover:underline"
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    if (!project) {
        return <p>Project not found.</p>;
    }

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate("/tl/projects")}
                className="text-blue-600 hover:underline"
            >
                ← Back to Projects
            </button>

            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    {project.name}
                </h1>

                <p className="mt-2 text-gray-500">
                    {project.description || "No description provided."}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="mt-2 text-xl font-semibold">{project.status}</p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Estimated Hours</p>
                    <p className="mt-2 text-xl font-semibold">
                        {project.estimatedHours} hours
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Manager</p>
                    <p className="mt-2 text-xl font-semibold">
                        {project.manager?.name || "Not available"}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Team Lead</p>
                    <p className="mt-2 text-xl font-semibold">
                        {project.teamLead?.name || "Not available"}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Start Date</p>
                    <p className="mt-2 text-xl font-semibold">
                        {new Date(project.startDate).toLocaleDateString()}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">End Date</p>
                    <p className="mt-2 text-xl font-semibold">
                        {new Date(project.endDate).toLocaleDateString()}
                    </p>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="border-b p-5">
                    <h2 className="text-lg font-semibold">
                        Project Tasks ({tasks.length})
                    </h2>
                </div>

                {tasksLoading ? (
                    <p className="p-6">Loading tasks...</p>
                ) : tasksError ? (
                    <p className="p-6 text-red-600">{tasksError}</p>
                ) : tasks.length === 0 ? (
                    <p className="p-8 text-center text-gray-500">
                        No tasks have been assigned to this project yet.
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
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {tasks.map((task) => (
                                    <tr key={task._id}>
                                        <td className="px-5 py-4">
                                            <p className="font-medium">{task.title}</p>
                                            <p className="text-sm text-gray-500">
                                                {task.description}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {task.employee?.name || "Not available"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {task.allocatedHours}
                                        </td>

                                        <td className="px-5 py-4">{task.status}</td>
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