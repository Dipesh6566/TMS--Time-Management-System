import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


export const login = async (req, res) => {
    try {


        const { email, password } = req.body;


        // 2. Validate input
        if (typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password) {
                
            return res.status(400).json({
                success: false,
                message: "Email and password are required!"
            });
        }


        // 3. Find user in MongoDB
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");


        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password!"
            });
        }


        // 4. Check whether account is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive!"
            });
        }


        // 5. Compare entered password with stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );


        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password!"
            });
        }


        // 6. Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured!");
        }


        // 7. Generate JWT
        const token = jwt.sign(
            {
                sub: user._id.toString()
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );


        // 8. Store JWT in an HttpOnly cookie
        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 1000
        });


        // 9. Remove password before returning user
        const safeUser = user.toObject();
        delete safeUser.password;


        // 10. Send response
        return res.status(200).json({
            success: true,
            message: "Login successful!",
            user: safeUser
        });


    } catch (error) {

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });

    }
};

export const getCurrentUser = async (req, res) => {
    try {

        // Get current user from MongoDB
        const user = await User.findById(req.user.id)
            .select("name email role isActive createdBy createdAt");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        console.error("Get Current User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


export const logout = async (req, res) => {
    try {

        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully!"
        });

    } catch (error) {

        console.error("Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};
