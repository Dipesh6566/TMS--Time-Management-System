import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";
import CreateEmployeeForm from "./CreateEmployeeForm.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [deactivatingId, setDeactivatingId] = useState(null);

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await userService.getAllUsers();
                setEmployees(response.users);
            } catch (error) {
                setError(error.message || "Failed to load employees.");
            } finally {
                setLoading(false);
            }
        };

        fetchEmployees();
    }, []);

    const handleEmployeeCreated = (employee) => {
        setEmployees((previousEmployees) => [employee, ...previousEmployees]);
        setShowCreateForm(false);
    };

    const handleDeactivate = async (employee) => {
        const confirmed = window.confirm(
            `Deactivate employee "${employee.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionError("");
            setDeactivatingId(employee._id);

            const response = await userService.deactivateUser(employee._id);

            setEmployees((previousEmployees) =>
                previousEmployees.map((item) =>
                    item._id === employee._id ? response.user : item
                )
            );
        } catch (error) {
            setActionError(error.message || "Failed to deactivate employee.");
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
                        Employees
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage the employees under your supervision.
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    className="tms-btn-primary"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Create Employee</span>
                </button>
            </div>

            {showCreateForm && (
                <CreateEmployeeForm
                    onUserCreated={handleEmployeeCreated}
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
                        All Employees
                    </h2>
                    <span className="tms-tabular rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {employees.length} total
                    </span>
                </div>

                {employees.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">
                        No employees have been created yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5">Employee</th>
                                    <th className="px-6 py-3.5">Email</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {employees.map((employee) => (
                                    <tr key={employee._id} className="transition-colors hover:bg-slate-50/80">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar name={employee.name} size="sm" />
                                                <span className="font-semibold text-slate-900">
                                                    {employee.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">
                                            {employee.email}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={employee.isActive ? "Active" : "Inactive"} />
                                        </td>
                                        <td className="px-6 py-4">
                                            {employee.isActive ? (
                                                <button
                                                    type="button"
                                                    disabled={deactivatingId === employee._id}
                                                    onClick={() => handleDeactivate(employee)}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                                                >
                                                    {deactivatingId === employee._id ? "Deactivating..." : "Deactivate"}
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

export default Employees;
