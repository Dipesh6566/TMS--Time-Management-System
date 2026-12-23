import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext.jsx";
import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { workBlogService } from "../../services/workBlogService.js";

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
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }


    const openTasks = tasks.filter(
        (task) => task.status !== "Completed"
    ).length;


    return (

        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Welcome, {user.name}
                </h1>
                <p className="mt-1 text-gray-500">
                    Here is an overview of your assigned work.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">My Projects</p>
                    <p className="mt-2 text-3xl font-bold">{projects.length}</p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Open Tasks</p>
                    <p className="mt-2 text-3xl font-bold">{openTasks}</p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Work Blogs</p>
                    <p className="mt-2 text-3xl font-bold">{blogs.length}</p>
                </div>
            </div>

            <div className="rounded-xl border bg-white p-5">
                <h2 className="mb-3 text-lg font-semibold">My Tasks</h2>

                {tasks.length === 0 ? (
                    <p className="text-gray-500">No tasks assigned yet.</p>
                ) : (
                    tasks.slice(0, 5).map((task) => (
                        <div
                            key={task._id}
                            className="flex justify-between gap-4 border-t py-3"
                        >
                            <span>{task.title}</span>
                            <span className="text-gray-500">{task.status}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default EmployeeDashboard;
