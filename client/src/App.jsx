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

//Employee Imports
import EmployeeDashboard from "./pages/employee/Dashboard.jsx";
import EmployeeProjects from "./pages/employee/Projects.jsx";
import EmployeeTasks from "./pages/employee/Tasks.jsx";
import EmployeeWorkBlogs from "./pages/employee/WorkBlogs.jsx";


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
                            element={<EmployeeProjects />}
                        />

                        <Route
                            path="tasks"
                            element={<EmployeeTasks />}
                        />

                        <Route
                            path="workblogs"
                            element={<EmployeeWorkBlogs />}
                        />

                    </Route>

                </Route>

            </Routes>

        </BrowserRouter>

    );

}

export default App;
