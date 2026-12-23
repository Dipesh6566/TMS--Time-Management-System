import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";
import CreateTeamLeadForm from "../../components/users/CreateTeamLeadForm.jsx";

function TeamLeads() {

    const [teamLeads, setTeamLeads] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [showCreateForm, setShowCreateForm] = useState(false);


    // Fetch Team Leads
    useEffect(() => {

        const fetchTeamLeads = async () => {

            try {

                const response = await userService.getTeamLeads();

                setTeamLeads(response.teamLeads);

            } catch (error) {

                setError(error.message || "Failed to fetch Team Leads.");

            } finally {

                setLoading(false);

            }

        };

        fetchTeamLeads();

    }, []);

    const handleUserCreated = (newUser) => {

        setTeamLeads((prevTeamLeads) => [
            newUser,
            ...prevTeamLeads
        ]);

        setShowCreateForm(false);

    };

    // Loading state
    if (loading) {
        return <p>Loading Team Leads...</p>;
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
                        Team Leads
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage the Team Leads under your supervision.
                    </p>

                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                    + Create Team Lead
                </button>

            </div>


            {showCreateForm && (

                <CreateTeamLeadForm
                    onUserCreated={handleUserCreated}
                    onCancel={() => setShowCreateForm(false)}
                />

            )}


            {/* Team Leads Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-5 border-b">

                    <h2 className="text-lg font-semibold">
                        All Team Leads ({teamLeads.length})
                    </h2>

                </div>


                {teamLeads.length === 0 ? (

                    <div className="p-10 text-center text-gray-500">

                        <p>No Team Leads found.</p>

                        <p className="text-sm mt-2">
                            Create your first Team Lead to get started.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>

                                    <th className="px-6 py-4">Name</th>

                                    <th className="px-6 py-4">Email</th>

                                    <th className="px-6 py-4">Role</th>

                                    <th className="px-6 py-4">Status</th>

                                    <th className="px-6 py-4">Created At</th>

                                </tr>

                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {teamLeads.map((tl) => (

                                    <tr
                                        key={tl._id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-6 py-4 font-medium text-slate-800">
                                            {tl.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {tl.email}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {tl.role}
                                        </td>

                                        <td className="px-6 py-4">

                                            <span className={`px-3 py-1 rounded-full text-xs ${tl.isActive
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-700"
                                                }`}>
                                                {tl.isActive ? "Active" : "Inactive"}
                                            </span>

                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {new Date(tl.createdAt).toLocaleDateString()}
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

export default TeamLeads;