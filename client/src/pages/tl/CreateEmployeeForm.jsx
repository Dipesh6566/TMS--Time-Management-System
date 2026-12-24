import { useState } from "react";
import { userService } from "../../services/userService.js";

function CreateEmployeeForm({ onUserCreated, onCancel }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await userService.createUser({
                ...formData,
                role: "employee"
            });

            onUserCreated(response.user);
        } catch (error) {
            setError(error.message || "Failed to create employee.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tms-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <div className="tms-modal-panel w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Create Employee
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Add a new employee to your team.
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
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Full Name
                        </label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Employee name"
                            required
                            className="tms-input"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name.test@example.com"
                            required
                            className="tms-input"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Temporary password"
                            minLength="6"
                            required
                            className="tms-input"
                        />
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
                            disabled={loading}
                            className="tms-btn-primary"
                        >
                            {loading ? "Creating..." : "Create Employee"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateEmployeeForm;
