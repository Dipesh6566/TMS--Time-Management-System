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

    return (
        <div className="tms-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <div className="tms-modal-panel w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Assign Team Lead
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Project: <span className="font-semibold text-slate-700">{project.name}</span>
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

                {error && (
                    <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="py-6 text-center text-sm text-slate-500">
                        Loading Team Leads...
                    </div>
                ) : teamLeads.length === 0 ? (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-500">
                            No active Team Leads available. Create a Team Lead first.
                        </p>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="tms-btn-secondary"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                Select Team Lead
                            </label>
                            <select
                                value={selectedTL}
                                onChange={(e) => setSelectedTL(e.target.value)}
                                className="tms-input"
                            >
                                <option value="">Choose a Team Lead</option>
                                {teamLeads.map((tl) => (
                                    <option key={tl._id} value={tl._id}>
                                        {tl.name} ({tl.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="tms-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="tms-btn-primary"
                            >
                                {submitting ? "Assigning..." : "Assign Team Lead"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default AssignTeamLead;
