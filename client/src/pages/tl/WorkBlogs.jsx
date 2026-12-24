import { useEffect, useState } from "react";
import { workBlogService } from "../../services/workBlogService.js";
import Avatar from "../../components/ui/Avatar.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";

function WorkBlogs() {
    const [blogs, setBlogs] = useState([]);
    const [comments, setComments] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const response = await workBlogService.getAllBlogs();
                setBlogs(response.blogs);
            } catch (error) {
                setError(error.message || "Failed to load work blogs.");
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    const handleReview = async (blog, status) => {
        const reviewComment = comments[blog._id] || "";

        if (status === "Needs Correction" && !reviewComment.trim()) {
            setError("Enter a comment before requesting a correction.");
            return;
        }

        try {
            const response = await workBlogService.reviewBlog(blog._id, {
                status,
                reviewComment
            });

            setBlogs((previousBlogs) =>
                previousBlogs.map((item) =>
                    item._id === blog._id ? response.blog : item
                )
            );

            setError("");
        } catch (error) {
            setError(error.message || "Failed to review work blog.");
        }
    };

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
            </div>
        );
    }

    const submittedBlogs = blogs.filter((blog) => blog.status === "Submitted");

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Work Blog Reviews
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Review daily progress reports submitted by your employees.
                    </p>
                </div>
                <span className="tms-tabular rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-600/20">
                    {submittedBlogs.length} awaiting review
                </span>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                </div>
            )}

            {submittedBlogs.length === 0 ? (
                <div className="tms-card p-12 text-center text-sm text-slate-500">
                    No submitted work blogs need review right now.
                </div>
            ) : (
                <div className="space-y-5">
                    {submittedBlogs.map((blog) => (
                        <div key={blog._id} className="tms-card space-y-4 p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <Avatar name={blog.employee?.name || "E"} size="md" />
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">
                                            {blog.employee?.name} ·{" "}
                                            <span className="font-semibold text-indigo-600">
                                                {blog.project?.name}
                                            </span>
                                        </h2>
                                        <p className="tms-tabular text-xs text-slate-500">
                                            Work date: {new Date(blog.workDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <StatusBadge status={blog.status} />
                            </div>

                            <div className="space-y-3">
                                {blog.entries.map((entry, index) => (
                                    <div
                                        key={entry._id || index}
                                        className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-semibold text-slate-800">
                                                {entry.task?.title}
                                            </p>
                                            <span className="tms-tabular rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                                                {entry.hoursWorked} hrs · {entry.progress}% complete
                                            </span>
                                        </div>
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500"
                                                style={{ width: `${Math.min(100, Math.max(0, entry.progress))}%` }}
                                            />
                                        </div>
                                        <p className="mt-2.5 text-sm text-slate-600">
                                            {entry.workDescription}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <textarea
                                value={comments[blog._id] || ""}
                                onChange={(event) =>
                                    setComments({
                                        ...comments,
                                        [blog._id]: event.target.value
                                    })
                                }
                                placeholder="Add review feedback (required when requesting corrections)"
                                rows="2"
                                className="tms-input"
                            />

                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => handleReview(blog, "Approved")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                                >
                                    Approve
                                </button>

                                <button
                                    onClick={() => handleReview(blog, "Needs Correction")}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 active:scale-95"
                                >
                                    Request Correction
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default WorkBlogs;
