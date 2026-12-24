import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";
import CreateTeamLeadForm from "../../components/users/CreateTeamLeadForm.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function TeamLeads() {
    const [teamLeads, setTeamLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [deactivatingId, setDeactivatingId] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);

    useEffect(() => {
        const fetchTeamLeads = async () => {
            try {
                const response = await userService.getAllUsers();
                setTeamLeads(response.users);
            } catch (error) {
                setError(error.message || "Failed to fetch Team Leads.");
            } finally {
                setLoading(false);
            }
        };

        fetchTeamLeads();
    }, []);

    const handleUserCreated = (newUser) => {
        setTeamLeads((prevTeamLeads) => [newUser, ...prevTeamLeads]);
        setShowCreateForm(false);
    };

    const handleDeactivate = async (tl) => {
        const confirmed = window.confirm(
            `Deactivate Team Lead "${tl.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionError("");
            setDeactivatingId(tl._id);

            const response = await userService.deactivateUser(tl._id);

            setTeamLeads((prevTeamLeads) =>
                prevTeamLeads.map((item) =>
                    item._id === tl._id ? response.user : item
                )
            );
        } catch (error) {
            setActionError(error.message || "Failed to deactivate Team Lead.");
        } finally {
            setDeactivatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Team Leads
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage the Team Leads under your supervision.
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    className="tms-btn-primary"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Create Team Lead</span>
                </button>
            </div>

            {showCreateForm && (
                <CreateTeamLeadForm
                    onUserCreated={handleUserCreated}
                    onCancel={() => setShowCreateForm(false)}
                />
            )}

            {actionError && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    <span>{actionError}</span>
                    <button
                        type="button"
                        onClick={() => setActionError("")}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-800"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <div className="tms-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-bold text-slate-900">
                        All Team Leads
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {teamLeads.length} total
                    </span>
                </div>

                {teamLeads.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">
                        <p className="font-medium text-slate-700">No Team Leads found.</p>
                        <p className="mt-1 text-sm">
                            Create your first Team Lead to get started.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Team Lead</th>
                                    <th className="px-6 py-3.5">Email</th>
                                    <th className="px-6 py-3.5">Role</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Created At</th>
                                    <th className="px-6 py-3.5">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {teamLeads.map((tl) => (
                                    <tr key={tl._id} className="transition-colors hover:bg-slate-50/80">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar name={tl.name} size="sm" />
                                                <span className="font-semibold text-slate-900">
                                                    {tl.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-slate-600">
                                            {tl.email}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                                                {tl.role}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <StatusBadge status={tl.isActive ? "Active" : "Inactive"} />
                                        </td>

                                        <td className="tms-tabular px-6 py-4 text-slate-500">
                                            {new Date(tl.createdAt).toLocaleDateString()}
                                        </td>

                                        <td className="px-6 py-4">
                                            {tl.isActive ? (
                                                <button
                                                    type="button"
                                                    disabled={deactivatingId === tl._id}
                                                    onClick={() => handleDeactivate(tl)}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                                                >
                                                    {deactivatingId === tl._id ? "Deactivating..." : "Deactivate"}
                                                </button>
                                            ) : (
                                                <span className="text-xs font-medium text-slate-400">
                                                    Deactivated
                                                </span>
                                            )}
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
