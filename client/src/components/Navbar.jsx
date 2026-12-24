import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./ui/Avatar.jsx";

const ROLE_LABELS = {
    manager: "Manager",
    tl: "Team Lead",
    employee: "Employee"
};

function Navbar({ onMenuClick }) {
    const { user, logout } = useAuth();

    if (!user) {
        return null;
    }

    return (
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
                {onMenuClick && (
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation menu"
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                )}

                <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                        Time Management System
                    </h1>
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/80 py-1 pl-1.5 pr-3">
                    <Avatar name={user.name} size="sm" />
                    <div className="hidden text-left sm:block">
                        <p className="text-xs font-semibold leading-tight text-slate-800">
                            {user.name}
                        </p>
                        <p className="text-[11px] font-medium leading-tight text-slate-500">
                            {ROLE_LABELS[user.role] || user.role}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 hover:text-rose-800 active:scale-95"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
                    </svg>
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
}

export default Navbar;
