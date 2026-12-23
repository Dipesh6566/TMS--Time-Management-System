import { useEffect, useState } from "react";
import { projectService } from "../../services/projectService.js";
import { useNavigate } from "react-router-dom";

function Projects() {

    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const navigate = useNavigate();


    // Fetch projects assigned to this Team Lead
    useEffect(() => {

        const fetchProjects = async () => {

            try {

                const response = await projectService.getAllProjects();

                setProjects(response.projects);

            } catch (error) {

                setError(error.message || "Failed to fetch projects.");

            } finally {

                setLoading(false);

            }

        };

        fetchProjects();

    }, []);


    // Loading state
    if (loading) {
        return <p>Loading your projects...</p>;
    }


    // Error state
    if (error) {
        return <p className="text-red-500">{error}</p>;
    }


    return (

        <div className="space-y-6">

            {/* Page Heading */}
            <div>

                <h1 className="text-3xl font-bold text-slate-800">
                    My Projects
                </h1>

                <p className="text-gray-500 mt-1">
                    View and manage the projects assigned to you.
                </p>

            </div>


            {/* Projects Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-5 border-b">

                    <h2 className="text-lg font-semibold">
                        Assigned Projects ({projects.length})
                    </h2>

                </div>


                {projects.length === 0 ? (

                    <div className="p-10 text-center text-gray-500">

                        <p>No projects assigned yet.</p>

                        <p className="text-sm mt-2">
                            Projects assigned to you will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>

                                    <th className="px-6 py-4">Project</th>
                                    <th className="px-6 py-4">Manager</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Estimated Hours</th>
                                    <th className="px-6 py-4">Start Date</th>
                                    <th className="px-6 py-4">End Date</th>
                                    <th className="px-6 py-4">Actions</th>

                                </tr>

                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {projects.map((project) => (

                                    <tr
                                        key={project._id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-6 py-4 font-medium text-slate-800">
                                            {project.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {project.manager?.name || "Not Available"}
                                        </td>

                                        <td className="px-6 py-4">

                                            <span className="px-3 py-1 rounded-full text-xs bg-blue-50 text-blue-700">
                                                {project.status}
                                            </span>

                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {project.estimatedHours} hrs
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {new Date(project.startDate).toLocaleDateString()}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {new Date(project.endDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => navigate(`/tl/projects/${project._id}`)}
                                                className="text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                                View
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

}

export default Projects;