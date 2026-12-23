import { useEffect, useState } from "react";
import CreateProjectForm from "../../components/projects/CreateProjectForm.jsx";
import AssignTeamLead from "../../components/projects/AssignTeamLead.jsx";
import { projectService } from "../../services/projectService.js";

const STATUS_TRANSITIONS = {
    Pending: ["Accepted"],
    Accepted: ["Active"],
    Active: ["On Hold", "Completed"],
    "On Hold": ["Active"],
    Completed: []
};

const STATUS_BUTTON_LABELS = {
    Accepted: "Accept",
    Active: "Activate",
    "On Hold": "Put On Hold",
    Completed: "Complete"
};

function Projects() {

    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [statusError, setStatusError] = useState("");
    const [updatingProjectId, setUpdatingProjectId] = useState(null);

    const [showCreateForm, setShowCreateForm] = useState(false);

    const [selectedProject, setSelectedProject] = useState(null);


    // Fetch projects when component loads
    useEffect(() => {

        const fetchProjects = async () => {

            try {

                const response = await projectService.getAllProjects();

                setProjects(response.projects);

            } catch (error) {

                setError(error.message || "Failed to fetch projects!");

            } finally {

                setLoading(false);

            }

        };

        fetchProjects();

    }, []);


    // Handle successful project creation
    const handleProjectCreated = (newProject) => {

        setProjects((prevProjects) => [
            newProject,
            ...prevProjects
        ]);

        setShowCreateForm(false);

    };
    // Assign Team Lead
    const handleTeamLeadAssigned = (updatedProject) => {

        setProjects((prevProjects) =>
            prevProjects.map((project) =>
                project._id === updatedProject._id
                    ? updatedProject
                    : project
            )
        );

        setSelectedProject(null);
    };

    // Update Project Status
    const handleStatusChange = async (projectId, newStatus) => {

        try {

            setStatusError("");
            setUpdatingProjectId(projectId);

            const response = await projectService.updateProjectStatus(
                projectId,
                newStatus
            );

            setProjects((prevProjects) =>
                prevProjects.map((project) =>
                    project._id === response.project._id
                        ? response.project
                        : project
                )
            );

        } catch (error) {

            setStatusError(error.message || "Failed to update project status.");

        } finally {

            setUpdatingProjectId(null);

        }

    };


    // Loading state
    if (loading) {
        return <p>Loading projects...</p>;
    }


    // Error state
    if (error) {
        return <p className="text-red-500">{error}</p>;
    }


    return (

        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex justify-between items-center">

                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Projects
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage and monitor your projects.
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                    + Create Project
                </button>

            </div>


            {/* Create Project Form */}
            {showCreateForm && (

                <CreateProjectForm
                    onProjectCreated={handleProjectCreated}
                    onCancel={() => setShowCreateForm(false)}
                />

            )}
            {/*assighn Team Lead*/}
            {selectedProject && (

                <AssignTeamLead
                    key={selectedProject._id}
                    project={selectedProject}
                    onAssigned={handleTeamLeadAssigned}
                    onCancel={() => setSelectedProject(null)}
                />

            )}


            {statusError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                    {statusError}
                </div>
            )}


            {/* Projects Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-5 border-b">

                    <h2 className="text-lg font-semibold">
                        All Projects ({projects.length})
                    </h2>

                </div>


                {projects.length === 0 ? (

                    <div className="p-10 text-center text-gray-500">

                        <p>No projects found.</p>

                        <p className="text-sm mt-2">
                            Create your first project to get started.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>
                                    <th className="px-6 py-4">Project</th>
                                    <th className="px-6 py-4">Team Lead</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Estimated Hours</th>
                                    <th className="px-6 py-4">Start Date</th>
                                    <th className="px-6 py-4">End Date</th>
                                    <th className="px-6 py-4">Action</th>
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
                                            {project.teamLead?.name || "Not Assigned"}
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

                                            <div className="flex flex-wrap items-center gap-3">

                                                {project.status !== "Completed" && (
                                                    <button
                                                        onClick={() => setSelectedProject(project)}
                                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                                    >
                                                        {project.teamLead ? "Change TL" : "Assign TL"}
                                                    </button>
                                                )}

                                                {(STATUS_TRANSITIONS[project.status] || []).map((nextStatus) => (
                                                    <button
                                                        key={nextStatus}
                                                        type="button"
                                                        disabled={updatingProjectId === project._id}
                                                        onClick={() => handleStatusChange(project._id, nextStatus)}
                                                        className="px-3 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                                                    >
                                                        {updatingProjectId === project._id
                                                            ? "Updating..."
                                                            : STATUS_BUTTON_LABELS[nextStatus]}
                                                    </button>
                                                ))}

                                            </div>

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