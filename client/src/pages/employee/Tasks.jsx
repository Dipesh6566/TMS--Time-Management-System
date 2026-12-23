import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext.jsx";
import { taskService } from "../../services/taskService.js";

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
        return <p>Loading tasks...</p>;
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }


    return (

        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">My Tasks</h1>
                <p className="mt-1 text-gray-500">
                    Tasks assigned to you.
                </p>
            </div>

            {tasks.length === 0 ? (
                <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
                    No tasks assigned yet.
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-sm text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Task</th>
                                    <th className="px-5 py-4">Project</th>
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
                                            {task.project?.name || "Project"}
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
                </div>
            )}
        </div>
    );
}

export default EmployeeTasks;
