import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

function Login() {
    const navigate = useNavigate();

    const { user, login, loading } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setIsSubmitting(true);

        try {
            const response = await login(formData);

            const role = response.user.role;

            navigate(`/${role}/dashboard`, {
                replace: true
            });
        } catch (error) {
            setError(error.message || "Login failed!");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 shadow-sm ring-1 ring-slate-200">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                    <span className="text-sm font-medium text-slate-600">
                        Checking session...
                    </span>
                </div>
            </div>
        );
    }

    if (user) {
        return (
            <Navigate
                to={`/${user.role}/dashboard`}
                replace
            />
        );
    }

    return (
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
            {/* Left Brand Panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
                <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />

                <div className="relative z-10 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-base font-extrabold shadow-lg shadow-indigo-500/30">
                        T
                    </span>
                    <span className="text-xl font-bold tracking-tight">TMS</span>
                </div>

                <div className="relative z-10 max-w-md space-y-6">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-white/15">
                        Internal Operations Portal
                    </span>

                    <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
                        Track projects, tasks, and daily work logs in one place.
                    </h1>

                    <p className="text-base leading-relaxed text-slate-400">
                        Built for Managers, Team Leads, and Employees to align on hours,
                        monitor progress, and streamline daily reviews.
                    </p>

                    <div className="grid grid-cols-3 gap-4 pt-4">
                        <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
                            <p className="text-xs font-medium text-slate-400">Managers</p>
                            <p className="mt-1 text-sm font-semibold text-white">Projects & TLs</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
                            <p className="text-xs font-medium text-slate-400">Team Leads</p>
                            <p className="mt-1 text-sm font-semibold text-white">Tasks & Reviews</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
                            <p className="text-xs font-medium text-slate-400">Employees</p>
                            <p className="mt-1 text-sm font-semibold text-white">Daily WorkBlogs</p>
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-xs text-slate-500">
                    TMS · Time Management System
                </p>
            </div>

            {/* Right Login Card */}
            <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-12">
                <div className="tms-card tms-page-enter w-full max-w-md p-8 sm:p-10">
                    <div className="mb-8">
                        <div className="mb-5 flex items-center gap-2.5 lg:hidden">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm font-extrabold text-white">
                                T
                            </span>
                            <span className="text-lg font-bold text-slate-900">TMS</span>
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            Welcome back
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-500">
                            Sign in with your workspace credentials to continue.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-sm font-semibold text-slate-700"
                            >
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="name.test@example.com"
                                autoComplete="email"
                                required
                                className="tms-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-sm font-semibold text-slate-700"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="tms-input pr-16"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="tms-btn-primary w-full py-3"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;
