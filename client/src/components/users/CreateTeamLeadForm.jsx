import { useState } from "react";
import { userService } from "../../services/userService.js";

function CreateTeamLeadForm({ onUserCreated, onCancel }) {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

    };


    // Handle form submission
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);
            setError("");

            const userData = {
                ...formData,
                role: "tl"
            };

            const response = await userService.createUser(userData);

            onUserCreated(response.user);

        } catch (error) {

            setError(error.message || "Failed to create Team Lead.");

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">

            <div>
                <h2 className="text-xl font-semibold text-slate-800">
                    Create Team Lead
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                    Create a new Team Lead account.
                </p>
            </div>


            {error && (
                <p className="text-red-500 text-sm">
                    {error}
                </p>
            )}


            <form onSubmit={handleSubmit} className="space-y-4">

                {/* Name */}
                <div>

                    <label className="block text-sm font-medium mb-2">
                        Full Name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Enter full name"
                        className="w-full border rounded-lg px-4 py-3"
                    />

                </div>


                {/* Email */}
                <div>

                    <label className="block text-sm font-medium mb-2">
                        Email Address
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="Enter email address"
                        className="w-full border rounded-lg px-4 py-3"
                    />

                </div>


                {/* Password */}
                <div>

                    <label className="block text-sm font-medium mb-2">
                        Password
                    </label>

                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="Create temporary password"
                        className="w-full border rounded-lg px-4 py-3"
                    />

                </div>


                {/* Buttons */}
                <div className="flex gap-3">

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? "Creating..." : "Create Team Lead"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="border px-5 py-2 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </div>

    );

}

export default CreateTeamLeadForm;