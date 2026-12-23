import { useEffect, useState } from "react";

import { projectService } from "../../services/projectService.js";

function EmployeeProjects() {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

        const fetchProjects = async () => {
            try {
                const response = await projectService.getAllProjects();
                setProjects(response.projects);
            } catch (error) {
                setError(error.message || "Failed to load projects.");
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();

    }, []);


    if (loading) {
        return <p>Loading projects...</p>;
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }


    return (

        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">My Projects</h1>
                <p className="mt-1 text-gray-500">
                    Projects with tasks assigned to you.
                </p>
            </div>

            {projects.length === 0 ? (
                <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
                    You do not have any assigned projects yet.
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="rounded-xl border bg-white p-6"
                        >
                            <div className="flex justify-between gap-3">
                                <h2 className="text-xl font-semibold">
                                    {project.name}
                                </h2>
                                <span className="h-fit rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
                                    {project.status}
                                </span>
                            </div>

                            <p className="mt-2 text-gray-600">
                                {project.description || "No description provided."}
                            </p>

                            <p className="mt-4 text-sm text-gray-500">
                                Team Lead: {project.teamLead?.name || "Not available"}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Dates: {new Date(project.startDate).toLocaleDateString()}
                                {" - "}
                                {new Date(project.endDate).toLocaleDateString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default EmployeeProjects;
