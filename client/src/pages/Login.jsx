import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";


function Login() {

    const navigate = useNavigate();

    const { user, login, loading } = useAuth();


    // Form data
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });


    // Loading and error states
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");


    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));

    };


    // Handle form submission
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


    // Wait for initial authentication check
    if (loading) {
        return <p>Checking session...</p>;
    }


    // Redirect already logged-in users
    if (user) {
        return (
            <Navigate
                to={`/${user.role}/dashboard`}
                replace
            />
        );
    }


    return (

        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">

            <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">

                {/* Heading */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-gray-900">
                        TMS
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Time Management System
                    </p>

                    <h2 className="text-xl font-semibold mt-6">
                        Welcome Back
                    </h2>

                    <p className="text-gray-500 text-sm mt-1">
                        Sign in to continue
                    </p>

                </div>


                {/* Login Form */}
                <form onSubmit={handleSubmit}>

                    {/* Email */}
                    <div className="mb-5">

                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Email Address
                        </label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            autoComplete="email"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>


                    {/* Password */}
                    <div className="mb-6">

                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Password
                        </label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>


                    {/* Error message */}
                    {error && (

                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-5">
                            {error}
                        </div>

                    )}


                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg py-3 transition"
                    >

                        {isSubmitting ? "Signing in..." : "Sign In"}

                    </button>

                </form>


                <p className="text-center text-xs text-gray-400 mt-8">
                    TMS · Internal Employee Portal
                </p>

            </div>

        </div>

    );

}

export default Login;