import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";


function Sidebar() {

    const { user } = useAuth();

    if (!user) {
        return null;
    }


    // Navigation links for different roles
    const navigation = {

        manager: [
            {
                name: "Dashboard",
                path: "/manager/dashboard"
            },
            {
                name: "Projects",
                path: "/manager/projects"
            },
            {
                name: "Team Leads",
                path: "/manager/team-leads"
            }
        ],


        tl: [
            {
                name: "Dashboard",
                path: "/tl/dashboard"
            },
            {
                name: "My Projects",
                path: "/tl/projects"
            },
            {
                name: "Employees",
                path: "/tl/employees"
            },
            {
                name: "Tasks",
                path: "/tl/tasks"
            },
            {
                name: "WorkBlogs",
                path: "/tl/workblogs"
            }
        ],


        employee: [
            {
                name: "Dashboard",
                path: "/employee/dashboard"
            },
            {
                name: "My Project",
                path: "/employee/project"
            },
            {
                name: "My Tasks",
                path: "/employee/tasks"
            },
            {
                name: "My WorkBlogs",
                path: "/employee/workblogs"
            }
        ]

    };


    // Get navigation links according to logged-in user's role
    const navItems = navigation[user.role] || [];


    return (

        <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">

            <h2 className="text-xl font-bold mb-8">
                TMS Workspace
            </h2>


            <nav className="flex flex-col gap-2">

                {navItems.map((item) => (

                    <NavLink
                        key={item.path}
                        to={item.path}
                        end
                        className={({ isActive }) =>

                            `px-4 py-3 rounded-lg transition-colors ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                            }`

                        }
                    >
                        {item.name}

                    </NavLink>

                ))}

            </nav>

        </aside>

    );

}

export default Sidebar;