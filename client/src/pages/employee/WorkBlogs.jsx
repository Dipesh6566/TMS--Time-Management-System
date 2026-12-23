import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { workBlogService } from "../../services/workBlogService.js";

function EmployeeWorkBlogs() {

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [blogs, setBlogs] = useState([]);

    const [projectId, setProjectId] = useState("");
    const [workDate, setWorkDate] = useState(
        new Date().toISOString().slice(0, 10)
    );

    const [formData, setFormData] = useState({
        task: "",
        hoursWorked: "",
        workDescription: "",
        progress: ""
    });

    const [editingBlogId, setEditingBlogId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    // Load projects and work blog history
    useEffect(() => {

        const fetchPageData = async () => {
            try {
                const projectResponse = await projectService.getAllProjects();
                const blogResponse = await workBlogService.getAllBlogs();

                setProjects(projectResponse.projects);
                setBlogs(blogResponse.blogs);
            } catch (error) {
                setError(error.message || "Failed to load work blogs.");
            } finally {
                setLoading(false);
            }
        };

        fetchPageData();

    }, []);


    // Load this employee's tasks for the selected project
    useEffect(() => {

        if (!projectId) {
            return;
        }

        const fetchTasks = async () => {
            try {
                const response = await taskService.getTasksByProject(projectId);
                const availableTasks = response.tasks.filter(
                    (task) => task.status !== "Completed"
                );
                setTasks(availableTasks);
            } catch (error) {
                setError(error.message || "Failed to load project tasks.");
            }
        };

        fetchTasks();

    }, [projectId]);


    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };


    const resetForm = () => {
        setProjectId("");
        setWorkDate(new Date().toISOString().slice(0, 10));
        setFormData({
            task: "",
            hoursWorked: "",
            workDescription: "",
            progress: ""
        });
        setEditingBlogId(null);
    };


    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const entry = {
            task: formData.task,
            hoursWorked: Number(formData.hoursWorked),
            workDescription: formData.workDescription,
            progress: Number(formData.progress)
        };

        try {
            if (editingBlogId) {
                await workBlogService.updateBlog(editingBlogId, {
                    entries: [entry]
                });
            } else {
                await workBlogService.createBlog({
                    project: projectId,
                    workDate,
                    entries: [entry]
                });
            }

            const blogResponse = await workBlogService.getAllBlogs();
            setBlogs(blogResponse.blogs);
            resetForm();
        } catch (error) {
            setError(error.message || "Failed to save work blog.");
        } finally {
            setSaving(false);
        }
    };


    const handleEdit = async (blog) => {
        const blogProjectId = blog.project._id;
        const firstEntry = blog.entries[0];

        setProjectId(blogProjectId);
        setWorkDate(new Date(blog.workDate).toISOString().slice(0, 10));
        setFormData({
            task: firstEntry.task._id,
            hoursWorked: firstEntry.hoursWorked,
            workDescription: firstEntry.workDescription,
            progress: firstEntry.progress
        });
        setEditingBlogId(blog._id);
        setError("");
    };


    const handleWithdraw = async (blog) => {
        const confirmed = window.confirm(
            "Withdraw this submitted work blog?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await workBlogService.deleteBlog(blog._id);
            setBlogs((previousBlogs) =>
                previousBlogs.filter((item) => item._id !== blog._id)
            );
        } catch (error) {
            setError(error.message || "Failed to withdraw work blog.");
        }
    };


    if (loading) {
        return <p>Loading work blogs...</p>;
    }


    const activeProjects = projects.filter(
        (project) => project.status === "Active"
    );


    return (

        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">My Work Blogs</h1>
                <p className="mt-1 text-gray-500">
                    Submit your work and review feedback from your Team Lead.
                </p>
            </div>

            {error && (
                <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-xl border bg-white p-6"
            >
                <h2 className="text-xl font-semibold">
                    {editingBlogId ? "Update Work Blog" : "Submit Work"}
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm font-medium">
                        Project
                        <select
                            value={projectId}
                            onChange={(event) => {
                                setProjectId(event.target.value);
                                setTasks([]);
                            }}
                            required
                            disabled={Boolean(editingBlogId)}
                            className="mt-2 block w-full rounded-lg border bg-white px-4 py-3"
                        >
                            <option value="">Select an active project</option>
                            {activeProjects.map((project) => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="text-sm font-medium">
                        Work date
                        <input
                            type="date"
                            value={workDate}
                            onChange={(event) => setWorkDate(event.target.value)}
                            required
                            disabled={Boolean(editingBlogId)}
                            className="mt-2 block w-full rounded-lg border px-4 py-3"
                        />
                    </label>
                </div>

                <label className="block text-sm font-medium">
                    Task
                    <select
                        name="task"
                        value={formData.task}
                        onChange={handleChange}
                        required
                        className="mt-2 block w-full rounded-lg border bg-white px-4 py-3"
                    >
                        <option value="">Select a task</option>
                        {tasks.map((task) => (
                            <option key={task._id} value={task._id}>
                                {task.title}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm font-medium">
                        Hours worked
                        <input
                            type="number"
                            name="hoursWorked"
                            min="0.1"
                            step="0.1"
                            value={formData.hoursWorked}
                            onChange={handleChange}
                            required
                            className="mt-2 block w-full rounded-lg border px-4 py-3"
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Progress (0–100%)
                        <input
                            type="number"
                            name="progress"
                            min="0"
                            max="100"
                            value={formData.progress}
                            onChange={handleChange}
                            required
                            className="mt-2 block w-full rounded-lg border px-4 py-3"
                        />
                    </label>
                </div>

                <label className="block text-sm font-medium">
                    Work description
                    <textarea
                        name="workDescription"
                        value={formData.workDescription}
                        onChange={handleChange}
                        rows="3"
                        required
                        className="mt-2 block w-full rounded-lg border px-4 py-3"
                    />
                </label>

                <div className="flex gap-3">
                    <button
                        disabled={saving || activeProjects.length === 0}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : editingBlogId
                                ? "Resubmit Work Blog"
                                : "Submit Work Blog"}
                    </button>

                    {editingBlogId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="rounded-lg border px-5 py-2"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">
                    Submission History ({blogs.length})
                </h2>

                {blogs.length === 0 ? (
                    <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
                        You have not submitted any work blogs yet.
                    </div>
                ) : (
                    blogs.map((blog) => (
                        <div
                            key={blog._id}
                            className="space-y-3 rounded-xl border bg-white p-5"
                        >
                            <div className="flex flex-wrap justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold">
                                        {blog.project.name} · {new Date(blog.workDate).toLocaleDateString()}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Status: {blog.status}
                                    </p>
                                </div>
                                {blog.reviewComment && (
                                    <p className="text-sm text-amber-700">
                                        Feedback: {blog.reviewComment}
                                    </p>
                                )}
                            </div>

                            {blog.entries.map((entry, index) => (
                                <p
                                    key={entry._id || index}
                                    className="text-sm text-gray-600"
                                >
                                    {entry.task.title}: {entry.hoursWorked} hours, {entry.progress}% — {entry.workDescription}
                                </p>
                            ))}

                            {(blog.status === "Submitted" ||
                                blog.status === "Needs Correction") && (
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => handleEdit(blog)}
                                        className="text-blue-600 hover:underline"
                                    >
                                        Edit and resubmit
                                    </button>

                                    {blog.status === "Submitted" && (
                                        <button
                                            onClick={() => handleWithdraw(blog)}
                                            className="text-red-600 hover:underline"
                                        >
                                            Withdraw
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default EmployeeWorkBlogs;
