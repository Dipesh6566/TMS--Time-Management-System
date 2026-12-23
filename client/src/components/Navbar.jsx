import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {

    const { user, logout } = useAuth();

    if (!user) {
        return null;
    }

    return (
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b">

            <h1 className="text-xl font-bold">
                TMS
            </h1>

            <div className="flex items-center gap-4">

                <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.role}</p>
                </div>

                <button
                    type="button"
                    onClick={logout}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                    Logout
                </button>

            </div>

        </header>
    );
}

export default Navbar;