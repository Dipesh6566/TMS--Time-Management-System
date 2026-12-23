import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { authService } from "../services/authService.js";


// 1. Create Context
const AuthContext = createContext(null);


// 2. Create Provider
export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);


    // 3. Check existing login when application loads
    useEffect(() => {

        const checkAuth = async () => {

            try {

                const response = await authService.getCurrentUser();

                setUser(response.user);

            } catch (error) {

                setUser(null);

                if (error.status !== 401) {
                    console.error("Authentication Check Failed:", error);
                }

            } finally {

                setLoading(false);

            }

        };

        checkAuth();

    }, []);


    // 4. Login function
    const login = async (credentials) => {

        const response = await authService.login(credentials);

        setUser(response.user);

        return response;

    };


    // 5. Logout function
    const logout = async () => {

        await authService.logout();

        setUser(null);

    };


    // 6. Values shared with other components
    const value = {
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        logout
    };


    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};


// 7. Custom Hook
export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;

};