import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { userService } from "../../services/userService.js";
import { workBlogService } from "../../services/workBlogService.js";

function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const projectResponse =
                    await projectService.getAllProjects();

                const employeeResponse =
                    await userService.getAllUsers();

                const blogResponse =
                    await workBlogService.getAllBlogs();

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
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }

    const pendingBlogs = blogs.filter(
        (blog) => blog.status === "Submitted"
    ).length;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Team Lead Dashboard
                </h1>
                <p className="mt-1 text-gray-500">
                    Here is an overview of your team and projects.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Assigned Projects</p>
                    <p className="mt-2 text-3xl font-bold">
                        {projects.length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Employees</p>
                    <p className="mt-2 text-3xl font-bold">
                        {employees.length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Blogs to Review</p>
                    <p className="mt-2 text-3xl font-bold">
                        {pendingBlogs}
                    </p>
                </div>
            </div>

            <div className="rounded-xl border bg-white p-5">
                <h2 className="mb-3 text-lg font-semibold">
                    Assigned Projects
                </h2>

                {projects.length === 0 ? (
                    <p className="text-gray-500">
                        No projects are assigned to you.
                    </p>
                ) : (
                    projects.map((project) => (
                        <div
                            key={project._id}
                            className="flex justify-between border-t py-3"
                        >
                            <span>{project.name}</span>
                            <span className="text-gray-500">
                                {project.status}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Dashboard;