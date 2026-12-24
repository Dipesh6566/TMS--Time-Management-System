import { useState } from "react";
import { projectService } from "../../services/projectService.js";

function CreateProjectForm({ onProjectCreated, onCancel }) {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        estimatedHours: "",
        startDate: "",
        endDate: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.endDate < formData.startDate) {
            setError("End date cannot be earlier than start date!");
            return;
        }

        setLoading(true);

        try {
            const projectData = {
                ...formData,
                estimatedHours: Number(formData.estimatedHours)
            };

            const response = await projectService.createProject(projectData);
            onProjectCreated(response.project);
        } catch (error) {
            setError(error.message || "Failed to create project!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tms-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <div className="tms-modal-panel w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
                <div className="mb-6 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Create New Project
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Define scope, estimated hours, and delivery dates.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Project Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Customer Portal v2"
                            required
                            className="tms-input"
                        />
                    </div>

                    <div>
                        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the project goals and deliverables"
                            rows="3"
                            className="tms-input"
                        />
                    </div>

                    <div>
                        <label htmlFor="estimatedHours" className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Estimated Hours
                        </label>
                        <input
                            type="number"
                            id="estimatedHours"
                            name="estimatedHours"
                            value={formData.estimatedHours}
                            onChange={handleChange}
                            min="1"
                            step="any"
                            placeholder="e.g. 160"
                            required
                            className="tms-input tms-tabular"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="startDate" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                Start Date
                            </label>
                            <input
                                type="date"
                                id="startDate"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                                className="tms-input"
                            />
                        </div>

                        <div>
                            <label htmlFor="endDate" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                End Date
                            </label>
                            <input
                                type="date"
                                id="endDate"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                                className="tms-input"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="tms-btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="tms-btn-primary"
                        >
                            {loading ? "Creating..." : "Create Project"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateProjectForm;
