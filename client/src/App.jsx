import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomeRedirect from "./components/HomeRedirect.jsx";

import DashboardLayout from "./layouts/DashboardLayout.jsx";

import Login from "./pages/Login.jsx";

// Manager pages
import ManagerDashboard from "./pages/manager/Dashboard.jsx";
import Projects from "./pages/manager/Projects.jsx";
import TeamLeads from "./pages/manager/TeamLeads.jsx";

//TL Imports
import TLProjects from "./pages/tl/Projects.jsx";
import TLProjectDetails from "./pages/tl/ProjectDetails.jsx";
import TLTasks from "./pages/tl/Tasks.jsx";
import TLEmployees from "./pages/tl/Employees.jsx";
import TLWorkBlogs from "./pages/tl/WorkBlogs.jsx";
import TLDashboard from "./pages/tl/Dashboard.jsx";


// Temporary dashboard pages
const EmployeeDashboard = () => <h1>Employee Dashboard</h1>;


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

                        <Route path="dashboard" element={<TLDashboard />} />

                        <Route path="projects" element={<TLProjects />} />

                        <Route
                            path="projects/:projectId"
                            element={<TLProjectDetails />}
                        />

                        <Route path="employees" element={<TLEmployees />} />

                        <Route path="tasks" element={<TLTasks />} />

                        <Route path="workblogs" element={<TLWorkBlogs />} />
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