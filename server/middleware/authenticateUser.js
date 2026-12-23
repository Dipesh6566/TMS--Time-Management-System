import jwt from "jsonwebtoken";
import User from "../models/User.js";


export const authenticateUser = async (req, res, next) => {
    try {

        // 1. Get JWT from browser cookie
        const token = req.cookies?.accessToken;


        // 2. Check whether token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });
        }


        // 3. Check whether JWT secret 3
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured!");

            return res.status(500).json({
                success: false,
                message: "Server configuration error!"
            });
        }


        // 4. Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // 5. Find user using ID stored in JWT
        const user = await User.findById(decoded.sub)
            .select("_id role isActive");


        // 6. Check whether user exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account no longer exists. Please log in again."
            });
        }


        // 7. Check whether account is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated!"
            });
        }


        // 8. Attach user information to request
        req.user = {
            id: user._id.toString(),
            role: user.role
        };


        // 9. Continue to the next middleware/controller
        next();


    } catch (error) {

        // Expired token
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }


        // Invalid token
        if (error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError" ||
            error.name === "CastError") {
                
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token!"
            });
        }


        console.error("Authentication Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};