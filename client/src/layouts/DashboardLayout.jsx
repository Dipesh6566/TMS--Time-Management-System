import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";


function DashboardLayout() {

    return (

        <div className="min-h-screen flex bg-slate-100">

            {/* Sidebar */}
            <Sidebar />


            {/* Main Content */}
            <div className="flex-1 min-w-0">

                {/* Navbar */}
                <Navbar />


                {/* Current Page */}
                <main className="p-6">

                    <Outlet />

                </main>

            </div>

        </div>

    );

}

export default DashboardLayout;