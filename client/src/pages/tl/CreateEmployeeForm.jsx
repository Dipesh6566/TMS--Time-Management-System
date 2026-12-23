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
        <div className="rounded-xl border bg-white p-6">
            <h2 className="mb-5 text-xl font-semibold">
                Create Employee
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Employee name"
                    required
                    className="w-full rounded-lg border px-4 py-3"
                />

                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Employee email"
                    required
                    className="w-full rounded-lg border px-4 py-3"
                />

                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Temporary password"
                    minLength="6"
                    required
                    className="w-full rounded-lg border px-4 py-3"
                />

                {error && (
                    <p className="text-sm text-red-600">{error}</p>
                )}

                <div className="flex gap-3">
                    <button
                        disabled={loading}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-white"
                    >
                        {loading ? "Creating..." : "Create Employee"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border px-5 py-2"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CreateEmployeeForm;