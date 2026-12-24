import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";
import { taskService } from "../../services/taskService.js";
import { workBlogService } from "../../services/workBlogService.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";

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
        return (
            <div className="space-y-5">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70" />
            </div>
        );
    }

    const activeProjects = projects.filter(
        (project) => project.status === "Active"
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    My Work Blogs
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Submit your daily work logs and review feedback from your Team Lead.
                </p>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="tms-card space-y-4 p-6">
                <h2 className="text-lg font-bold text-slate-900">
                    {editingBlogId ? "Update Work Blog" : "Submit Daily Work"}
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm font-semibold text-slate-700">
                        Project
                        <select
                            value={projectId}
                            onChange={(event) => {
                                setProjectId(event.target.value);
                                setTasks([]);
                            }}
                            required
                            disabled={Boolean(editingBlogId)}
                            className="tms-input mt-1.5"
                        >
                            <option value="">Select an active project</option>
                            {activeProjects.map((project) => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="text-sm font-semibold text-slate-700">
                        Work Date
                        <input
                            type="date"
                            value={workDate}
                            onChange={(event) => setWorkDate(event.target.value)}
                            required
                            disabled={Boolean(editingBlogId)}
                            className="tms-input mt-1.5"
                        />
                    </label>
                </div>

                <label className="block text-sm font-semibold text-slate-700">
                    Task
                    <select
                        name="task"
                        value={formData.task}
                        onChange={handleChange}
                        required
                        className="tms-input mt-1.5"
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
                    <label className="text-sm font-semibold text-slate-700">
                        Hours Worked
                        <input
                            type="number"
                            name="hoursWorked"
                            min="0.1"
                            step="0.1"
                            value={formData.hoursWorked}
                            onChange={handleChange}
                            required
                            className="tms-input tms-tabular mt-1.5"
                        />
                    </label>

                    <label className="text-sm font-semibold text-slate-700">
                        Progress (0–100%)
                        <input
                            type="number"
                            name="progress"
                            min="0"
                            max="100"
                            value={formData.progress}
                            onChange={handleChange}
                            required
                            className="tms-input tms-tabular mt-1.5"
                        />
                    </label>
                </div>

                <label className="block text-sm font-semibold text-slate-700">
                    Work Description
                    <textarea
                        name="workDescription"
                        value={formData.workDescription}
                        onChange={handleChange}
                        rows="3"
                        required
                        className="tms-input mt-1.5"
                    />
                </label>

                <div className="flex flex-wrap gap-3 pt-1">
                    <button
                        disabled={saving || activeProjects.length === 0}
                        className="tms-btn-primary"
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
                            className="tms-btn-secondary"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">
                        Submission History
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {blogs.length} total
                    </span>
                </div>

                {blogs.length === 0 ? (
                    <div className="tms-card p-10 text-center text-sm text-slate-500">
                        You have not submitted any work blogs yet.
                    </div>
                ) : (
                    blogs.map((blog) => (
                        <div key={blog._id} className="tms-card space-y-3 p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        {blog.project.name}
                                    </h3>
                                    <p className="tms-tabular mt-0.5 text-xs text-slate-500">
                                        Work date: {new Date(blog.workDate).toLocaleDateString()}
                                    </p>
                                </div>
                                <StatusBadge status={blog.status} />
                            </div>

                            {blog.reviewComment && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                                    Feedback: {blog.reviewComment}
                                </div>
                            )}

                            <div className="space-y-2">
                                {blog.entries.map((entry, index) => (
                                    <div
                                        key={entry._id || index}
                                        className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="font-semibold text-slate-900">
                                                {entry.task.title}
                                            </span>
                                            <span className="tms-tabular text-xs font-semibold text-slate-500">
                                                {entry.hoursWorked} hrs · {entry.progress}%
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500"
                                                style={{ width: `${Math.min(100, Math.max(0, entry.progress))}%` }}
                                            />
                                        </div>
                                        <p className="mt-2 text-xs text-slate-600">
                                            {entry.workDescription}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {(blog.status === "Submitted" ||
                                blog.status === "Needs Correction") && (
                                <div className="flex flex-wrap gap-3 pt-1">
                                    <button
                                        onClick={() => handleEdit(blog)}
                                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                    >
                                        Edit and resubmit
                                    </button>

                                    {blog.status === "Submitted" && (
                                        <button
                                            onClick={() => handleWithdraw(blog)}
                                            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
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
