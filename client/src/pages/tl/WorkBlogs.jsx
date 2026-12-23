import { useEffect, useState } from "react";
import { workBlogService } from "../../services/workBlogService.js";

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
        return <p>Loading work blogs...</p>;
    }

    const submittedBlogs = blogs.filter(
        (blog) => blog.status === "Submitted"
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Work Blog Reviews
                </h1>
                <p className="mt-1 text-gray-500">
                    Review reports submitted by your employees.
                </p>
            </div>

            {error && <p className="text-red-600">{error}</p>}

            {submittedBlogs.length === 0 ? (
                <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
                    No submitted work blogs need review.
                </div>
            ) : (
                <div className="space-y-4">
                    {submittedBlogs.map((blog) => (
                        <div
                            key={blog._id}
                            className="space-y-4 rounded-xl border bg-white p-6"
                        >
                            <div>
                                <h2 className="text-xl font-semibold">
                                    {blog.employee?.name} · {blog.project?.name}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Work date:{" "}
                                    {new Date(blog.workDate).toLocaleDateString()}
                                </p>
                            </div>

                            {blog.entries.map((entry, index) => (
                                <div
                                    key={entry._id || index}
                                    className="rounded-lg bg-slate-50 p-4"
                                >
                                    <p className="font-medium">
                                        {entry.task?.title} · {entry.hoursWorked} hours ·{" "}
                                        {entry.progress}% complete
                                    </p>
                                    <p className="mt-1 text-gray-600">
                                        {entry.workDescription}
                                    </p>
                                </div>
                            ))}

                            <textarea
                                value={comments[blog._id] || ""}
                                onChange={(event) =>
                                    setComments({
                                        ...comments,
                                        [blog._id]: event.target.value
                                    })
                                }
                                placeholder="Comment (required for corrections)"
                                rows="2"
                                className="w-full rounded-lg border px-4 py-3"
                            />

                            <div className="flex gap-3">
                                <button
                                    onClick={() =>
                                        handleReview(blog, "Approved")
                                    }
                                    className="rounded-lg bg-green-600 px-4 py-2 text-white"
                                >
                                    Approve
                                </button>

                                <button
                                    onClick={() =>
                                        handleReview(blog, "Needs Correction")
                                    }
                                    className="rounded-lg border px-4 py-2 text-amber-700"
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