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


    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));

    };


    // Handle form submission
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        // Validate dates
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

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">

            <h2 className="text-xl font-semibold text-slate-800 mb-6">
                Create New Project
            </h2>


            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Project Name */}
                <div>

                    <label htmlFor="name" className="block text-sm font-medium mb-2">
                        Project Name
                    </label>

                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter project name"
                        required
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>


                {/* Description */}
                <div>

                    <label htmlFor="description" className="block text-sm font-medium mb-2">
                        Description
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the project"
                        rows="3"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>


                {/* Estimated Hours */}
                <div>

                    <label htmlFor="estimatedHours" className="block text-sm font-medium mb-2">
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
                        placeholder="Enter estimated hours"
                        required
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>


                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>

                        <label htmlFor="startDate" className="block text-sm font-medium mb-2">
                            Start Date
                        </label>

                        <input
                            type="date"
                            id="startDate"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />

                    </div>


                    <div>

                        <label htmlFor="endDate" className="block text-sm font-medium mb-2">
                            End Date
                        </label>

                        <input
                            type="date"
                            id="endDate"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />

                    </div>

                </div>


                {/* Error */}
                {error && (
                    <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                        {error}
                    </p>
                )}


                {/* Buttons */}
                <div className="flex justify-end gap-3">

                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-5 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? "Creating..." : "Create Project"}
                    </button>

                </div>

            </form>

        </div>

    );

}

export default CreateProjectForm;