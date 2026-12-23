import { useEffect, useState } from "react";
import { projectService } from "../../services/projectService.js";
import { userService } from "../../services/userService.js";

function Dashboard() {

    const [projects, setProjects] = useState([]);
    const [teamLeads, setTeamLeads] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // Fetch dashboard data
    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const [projectResponse, teamLeadResponse] = await Promise.all([
                    projectService.getAllProjects(),
                    userService.getTeamLeads()
                ]);

                setProjects(projectResponse.projects);
                setTeamLeads(teamLeadResponse.teamLeads);

            } catch (error) {

                setError(error.message || "Failed to load dashboard.");

            } finally {

                setLoading(false);

            }

        };

        fetchDashboardData();

    }, []);


    // Loading state
    if (loading) {
        return <p>Loading dashboard...</p>;
    }


    // Error state
    if (error) {
        return <p className="text-red-500">{error}</p>;
    }


    // Calculate dashboard statistics
    const totalProjects = projects.length;

    const activeProjects = projects.filter(
        (project) => project.status === "Active"
    ).length;

    const totalTeamLeads = teamLeads.length;

    const unassignedProjects = projects.filter(
        (project) => !project.teamLead
    ).length;


    // Recent projects (latest first)
    const recentProjects = [...projects]
        .sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);


    const stats = [
        {
            title: "Total Projects",
            value: totalProjects,
            color: "bg-blue-50 text-blue-700"
        },
        {
            title: "Active Projects",
            value: activeProjects,
            color: "bg-green-50 text-green-700"
        },
        {
            title: "Total Team Leads",
            value: totalTeamLeads,
            color: "bg-purple-50 text-purple-700"
        },
        {
            title: "Unassigned Projects",
            value: unassignedProjects,
            color: "bg-orange-50 text-orange-700"
        }
    ];


    return (

        <div className="space-y-8">

            {/* Heading */}
            <div>

                <h1 className="text-3xl font-bold text-slate-800">
                    Manager Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                    Overview of your projects and Team Leads.
                </p>

            </div>


            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {stats.map((stat) => (

                    <div
                        key={stat.title}
                        className="bg-white border border-gray-200 rounded-xl p-6"
                    >

                        <p className="text-gray-500 text-sm">
                            {stat.title}
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800 mt-3">
                            {stat.value}
                        </h2>

                        <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs ${stat.color}`}>
                            Overview
                        </span>

                    </div>

                ))}

            </div>


            {/* Recent Projects */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                <div className="p-5 border-b">

                    <h2 className="text-lg font-semibold text-slate-800">
                        Recent Projects
                    </h2>

                </div>


                {recentProjects.length === 0 ? (

                    <div className="p-10 text-center text-gray-500">
                        No projects available.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>

                                    <th className="px-6 py-4">Project</th>
                                    <th className="px-6 py-4">Team Lead</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Start Date</th>
                                    <th className="px-6 py-4">End Date</th>

                                </tr>

                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {recentProjects.map((project) => (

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
                                            {new Date(project.startDate).toLocaleDateString()}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {new Date(project.endDate).toLocaleDateString()}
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

export default Dashboard;