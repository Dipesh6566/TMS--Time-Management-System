import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";


const ProtectedRoute = ({ allowedRoles }) => {

    const { user, loading } = useAuth();


    // 1. Wait until authentication check finishes
    if (loading) {
        return <p>Checking authentication...</p>;
    }


    // 2. Check whether user is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }


    // 3. Check whether user's role is allowed
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to={`/${user.role}/dashboard`} replace />;
    }


    // 4. Allow access to the requested page
    return <Outlet />;

};

export default ProtectedRoute;