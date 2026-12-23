import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomeRedirect from "./components/HomeRedirect.jsx";

import DashboardLayout from "./layouts/DashboardLayout.jsx";

import Login from "./pages/Login.jsx";

// Manager pages
import ManagerDashboard from "./pages/manager/Dashboard.jsx";
import Projects from "./pages/manager/Projects.jsx";
import TeamLeads from "./pages/manager/TeamLeads.jsx";


// Temporary dashboard pages
const EmployeeDashboard = () => <h1>Employee Dashboard</h1>;
const TLDashboard = () => <h1>TL Dashboard</h1>;


function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Root Redirect */}
                <Route path="/" element={<HomeRedirect />} />


                {/* Login */}
                <Route path="/login" element={<Login />} />


                {/* ================= MANAGER ================= */}

                <Route element={<ProtectedRoute allowedRoles={["manager"]} />}>

                    <Route path="/manager" element={<DashboardLayout />}>

                        <Route
                            path="dashboard"
                            element={<ManagerDashboard />}
                        />

                        <Route
                            path="projects"
                            element={<Projects />}
                        />

                        <Route
                            path="team-leads"
                            element={<TeamLeads />}
                        />

                    </Route>

                </Route>


                {/* ================= TEAM LEAD ================= */}

                <Route element={<ProtectedRoute allowedRoles={["tl"]} />}>

                    <Route path="/tl" element={<DashboardLayout />}>

                        <Route
                            path="dashboard"
                            element={<TLDashboard />}
                        />

                        <Route
                            path="projects"
                            element={<h1>My Projects</h1>}
                        />

                        <Route
                            path="employees"
                            element={<h1>Employees</h1>}
                        />

                        <Route
                            path="tasks"
                            element={<h1>Tasks</h1>}
                        />

                        <Route
                            path="workblogs"
                            element={<h1>WorkBlogs</h1>}
                        />

                    </Route>

                </Route>


                {/* ================= EMPLOYEE ================= */}

                <Route element={<ProtectedRoute allowedRoles={["employee"]} />}>

                    <Route path="/employee" element={<DashboardLayout />}>

                        <Route
                            path="dashboard"
                            element={<EmployeeDashboard />}
                        />

                        <Route
                            path="project"
                            element={<h1>My Project</h1>}
                        />

                        <Route
                            path="tasks"
                            element={<h1>My Tasks</h1>}
                        />

                        <Route
                            path="workblogs"
                            element={<h1>My WorkBlogs</h1>}
                        />

                    </Route>

                </Route>

            </Routes>

        </BrowserRouter>

    );

}

export default App;