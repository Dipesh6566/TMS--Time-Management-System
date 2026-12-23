import bcrypt from "bcrypt";
import User from "../models/User.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";


// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Check whether the logged-in user can manage
// the requested user's account

const canManageUser = (actor, targetUser) => {

    const creatorId = targetUser.createdBy?.toString();

    if (
        actor.role === "manager" &&
        targetUser.role === "tl" &&
        creatorId === actor.id
    ) {
        return true;
    }

    if (
        actor.role === "tl" &&
        targetUser.role === "employee" &&
        creatorId === actor.id
    ) {
        return true;
    }

    return false;
};


// Check whether the logged-in user can access
// another user's profile

const canAccessUser = (actor, targetUser) => {

    const isSelf = targetUser._id.toString() === actor.id;

    return isSelf || canManageUser(actor, targetUser);

};



// ==========================================
// CREATE USER
// ==========================================

export const createUser = async (req, res) => {
    try {

        // 1. Extract fields
        const { name, email, password, role } = req.body;

        const createdBy = req.user.id;
        const creatorRole = req.user.role;


        // 2. Validate required fields
        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password ||
            !role
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided!"
            });
        }


        // 3. Determine which role the creator can create
        let allowedRole;

        if (creatorRole === "manager") {
            allowedRole = "tl";
        }

        else if (creatorRole === "tl") {
            allowedRole = "employee";
        }

        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to create users!"
            });
        }


        // 4. Prevent unauthorized role creation
        if (role !== allowedRole) {
            return res.status(403).json({
                success: false,
                message: `You can only create ${allowedRole} accounts!`
            });
        }


        // 5. Validate email format
        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address!"
            });
        }


        // 6. Validate password
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters!"
            });
        }


        // 7. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);


        // 8. Create user
        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            createdBy
        });


        // 9. Remove password before returning response
        const { password: _, ...userWithoutPassword } = newUser.toObject();


        // 10. Send response
        return res.status(201).json({
            success: true,
            message: "User created successfully!",
            user: userWithoutPassword
        });


    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Create User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// GET USERS
// ==========================================

export const getUser = async (req, res) => {
    try {

        // 1. Get logged-in user
        const { id, role } = req.user;


        // 2. Prepare filter
        let filter;


        // Manager sees TLs created by them
        if (role === "manager") {

            filter = {
                role: "tl",
                createdBy: id
            };

        }


        // TL sees employees created by them
        else if (role === "tl") {

            filter = {
                role: "employee",
                createdBy: id
            };

        }


        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view the users list!"
            });
        }


        // 3. Fetch users
        const users = await User.find(filter)
            .select("-password")
            .populate("createdBy", "name email role");


        // 4. Return response
        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });


    } catch (error) {

        console.error("Get Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users!"
        });
    }
};



// ==========================================
// GET USER BY ID
// ==========================================

export const getUserById = async (req, res) => {
    try {

        // 1. Get logged-in user
        const actor = req.user;


        // 2. Find requested user
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }


        // 3. Check whether user can access this profile
        if (!canAccessUser(actor, user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this profile!"
            });
        }


        // 4. Populate creator information
        await user.populate("createdBy", "name email role");


        // 5. Return response
        return res.status(200).json({
            success: true,
            user
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID!"
            });
        }

        console.error("Get User By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// UPDATE USER
// ==========================================

export const updateUser = async (req, res) => {
    try {

        // 1. Allowed fields
        const allowedFields = ["name", "email"];

        const updateData = {};


        // 2. Build update object
        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }

        }


        // 3. Check empty update
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update!"
            });
        }


        // 4. Find target user
        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }


        // 5. Check access permission
        if (!canAccessUser(req.user, targetUser)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this user!"
            });
        }


        // 6. Validate name
        if (updateData.name !== undefined) {

            if (
                typeof updateData.name !== "string" ||
                !updateData.name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty!"
                });
            }

            updateData.name = updateData.name.trim();
        }


        // 7. Validate email
        if (updateData.email !== undefined) {

            if (
                typeof updateData.email !== "string" ||
                !updateData.email.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Email cannot be empty!"
                });
            }

            updateData.email = updateData.email.trim().toLowerCase();

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(updateData.email)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email format!"
                });
            }
        }


        // 8. Update user
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );


        // 9. Return response
        return res.status(200).json({
            success: true,
            message: "User details updated successfully!",
            user: updatedUser
        });


    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists!"
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// DELETE USER (SOFT DELETE)
// ==========================================

export const deleteUser = async (req, res) => {
    try {

        // 1. Find target user
        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }


        // 2. Prevent self-deactivation
        if (targetUser._id.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account!"
            });
        }


        // 3. Check management permission
        if (!canManageUser(req.user, targetUser)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to deactivate this user!"
            });
        }


        // 4. Check whether account is already inactive
        if (!targetUser.isActive) {
            return res.status(400).json({
                success: false,
                message: "This account is already inactive!"
            });
        }


        // 5. Prevent deactivating TL with unfinished projects
        if (targetUser.role === "tl") {

            const assignedProjects = await Project.find({
                teamLead: targetUser._id,
                isActive: true,
                status: { $ne: "Completed" }
            }).select("_id");

            if (assignedProjects.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Reassign the TL's unfinished projects before deactivating this account."
                });
            }
        }


        // 6. Prevent deactivating employees with unfinished tasks
        if (targetUser.role === "employee") {

            const assignedTasks = await Task.find({
                employee: targetUser._id,
                isActive: true,
                status: { $ne: "Completed" }
            }).select("_id");

            if (assignedTasks.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Complete or reassign the employee's unfinished tasks before deactivating this account."
                });
            }
        }


        // 7. Soft delete
        targetUser.isActive = false;

        await targetUser.save();


        // 8. Return response
        return res.status(200).json({
            success: true,
            message: "User account deactivated successfully!",
            user: targetUser
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID!"
            });
        }

        console.error("Delete User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

export const getTeamLeads = async (req, res) => {
    try {

        // Get logged-in Manager ID
        const managerId = req.user.id;


        // Find active TLs created by this Manager
        const teamLeads = await User.find({
            role: "tl",
            createdBy: managerId,
            isActive: true
        }).select("name email role");


        return res.status(200).json({
            success: true,
            count: teamLeads.length,
            teamLeads
        });


    } catch (error) {

        console.error("Get Team Leads Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};