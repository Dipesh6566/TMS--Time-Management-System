import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_LABELS = {
    manager: "Project Manager",
    tl: "Team Lead",
    employee: "Employee"
};

function NavIcon({ type }) {
    const props = {
        className: "h-5 w-5 shrink-0",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        strokeWidth: 1.8
    };

    switch (type) {
        case "dashboard":
            return (
                <svg {...props}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                </svg>
            );
        case "projects":
            return (
                <svg {...props}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
                </svg>
            );
        case "users":
            return (
                <svg {...props}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h7a4 4 0 014 4v2zM13 7a4 4 0 11-8 0 4 4 0 018 0zm6 2a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            );
        case "tasks":
            return (
                <svg {...props}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
            );
        case "blogs":
            return (
                <svg {...props}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            );
        default:
            return null;
    }
}

function Sidebar({ isOpen = false, onClose }) {
    const { user } = useAuth();

    if (!user) {
        return null;
    }

    const navigation = {
        manager: [
            { name: "Dashboard", path: "/manager/dashboard", icon: "dashboard" },
            { name: "Projects", path: "/manager/projects", icon: "projects" },
            { name: "Team Leads", path: "/manager/team-leads", icon: "users" }
        ],
        tl: [
            { name: "Dashboard", path: "/tl/dashboard", icon: "dashboard" },
            { name: "My Projects", path: "/tl/projects", icon: "projects" },
            { name: "Employees", path: "/tl/employees", icon: "users" },
            { name: "Tasks", path: "/tl/tasks", icon: "tasks" },
            { name: "WorkBlogs", path: "/tl/workblogs", icon: "blogs" }
        ],
        employee: [
            { name: "Dashboard", path: "/employee/dashboard", icon: "dashboard" },
            { name: "My Project", path: "/employee/project", icon: "projects" },
            { name: "My Tasks", path: "/employee/tasks", icon: "tasks" },
            { name: "My WorkBlogs", path: "/employee/workblogs", icon: "blogs" }
        ]
    };

    const navItems = navigation[user.role] || [];

    return (
        <>
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
                    aria-hidden="true"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between bg-slate-950 text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="p-5">
                    <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm font-extrabold tracking-tight text-white shadow-lg shadow-indigo-500/30">
                                T
                            </span>
                            <div>
                                <h2 className="text-base font-bold tracking-tight text-white">
                                    TMS Workspace
                                </h2>
                                <p className="text-[11px] font-medium text-slate-400">
                                    Time & Task Suite
                                </p>
                            </div>
                        </div>

                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close navigation menu"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>

                    <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Navigation
                    </p>

                    <nav className="flex flex-col gap-1.5">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                                        isActive
                                            ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/25"
                                            : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                    }`
                                }
                            >
                                <NavIcon type={item.icon} />
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="border-t border-white/10 p-4">
                    <div className="rounded-xl bg-white/[0.04] p-3.5 ring-1 ring-white/10">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Signed in as
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-white">
                            {user.name}
                        </p>
                        <span className="mt-1.5 inline-flex items-center rounded-md bg-indigo-500/20 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
                            {ROLE_LABELS[user.role] || user.role}
                        </span>
                    </div>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;
