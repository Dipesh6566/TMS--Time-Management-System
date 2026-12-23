import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";
import CreateEmployeeForm from "./CreateEmployeeForm.jsx";

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
        setEmployees((previousEmployees) => [
            employee,
            ...previousEmployees
        ]);

        setShowCreateForm(false);
    };

    if (loading) {
        return <p>Loading employees...</p>;
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Employees
                </h1>
                <p className="mt-1 text-gray-500">
                    Employees created by you.
                </p>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-white"
                >
                    + Create Employee
                </button>
            </div>

            {showCreateForm && (
                <CreateEmployeeForm
                    onUserCreated={handleEmployeeCreated}
                    onCancel={() => setShowCreateForm(false)}
                />
            )}


            <div className="overflow-hidden rounded-xl border bg-white">
                <div className="border-b p-5">
                    <h2 className="font-semibold">
                        Employees ({employees.length})
                    </h2>
                </div>

                {employees.length === 0 ? (
                    <p className="p-8 text-center text-gray-500">
                        No employees have been created yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-sm text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {employees.map((employee) => (
                                    <tr key={employee._id}>
                                        <td className="px-6 py-4 font-medium">
                                            {employee.name}
                                        </td>
                                        <td className="px-6 py-4">
                                            {employee.email}
                                        </td>
                                        <td className="px-6 py-4">
                                            {employee.isActive
                                                ? "Active"
                                                : "Inactive"}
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