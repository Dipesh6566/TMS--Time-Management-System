import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";
import { projectService } from "../../services/projectService.js";

function AssignTeamLead({ project, onAssigned, onCancel }) {

    const [teamLeads, setTeamLeads] = useState([]);

    const [selectedTL, setSelectedTL] = useState(
        project.teamLead?._id || ""
    );

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");


    // Fetch available Team Leads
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


    // Handle assignment
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!selectedTL) {
            setError("Please select a Team Lead.");
            return;
        }

        try {

            setSubmitting(true);
            setError("");

            const response = await projectService.assignTeamLead(
                project._id,
                selectedTL
            );

            onAssigned(response.project);

        } catch (error) {

            setError(error.message || "Failed to assign Team Lead.");

        } finally {

            setSubmitting(false);

        }

    };


    if (loading) {
        return <p>Loading Team Leads...</p>;
    }


    return (

        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">

            <h2 className="text-xl font-semibold text-slate-800">
                Assign Team Lead
            </h2>

            <p className="text-sm text-gray-500">
                Project: {project.name}
            </p>


            {error && (
                <p className="text-red-500 text-sm">
                    {error}
                </p>
            )}


            {teamLeads.length === 0 ? (

                <p className="text-gray-500">
                    No active Team Leads available. Create a Team Lead first.
                </p>

            ) : (

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>

                        <label className="block text-sm font-medium mb-2">
                            Select Team Lead
                        </label>

                        <select
                            value={selectedTL}
                            onChange={(e) => setSelectedTL(e.target.value)}
                            className="w-full border rounded-lg px-4 py-3"
                        >

                            <option value="">
                                Choose a Team Lead
                            </option>

                            {teamLeads.map((tl) => (

                                <option key={tl._id} value={tl._id}>
                                    {tl.name} ({tl.email})
                                </option>

                            ))}

                        </select>

                    </div>


                    <div className="flex gap-3">

                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {submitting ? "Assigning..." : "Assign Team Lead"}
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

            )}

        </div>

    );

}

export default AssignTeamLead;