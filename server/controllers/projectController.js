import Project from "../models/Project.js";
import User from "../models/User.js";
import Task from "../models/Task.js";
import WorkBlog from "../models/WorkBlog.js";


// ==========================================
// CREATE PROJECT
// ==========================================

export const createProject = async (req, res) => {
    try {

        // 1. Extract project details
        const {
            name,
            description,
            estimatedHours,
            startDate,
            endDate,

        } = req.body;

        // Manager identity comes from JWT
        const manager = req.user.id;


        // 2. Validate required fields
        if (
            typeof name !== "string" ||
            !name.trim() ||
            estimatedHours === undefined ||
            !startDate ||
            !endDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, estimatedHours, startDate and endDate are required."
            });
        }


        // 3. Validate estimated hours
        if (
            typeof estimatedHours !== "number" ||
            !Number.isFinite(estimatedHours) ||
            estimatedHours < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Estimated hours must be a positive number of at least 1."
            });
        }


        // 4. Validate project dates
        const parsedStartDate = new Date(startDate);
        const parsedEndDate = new Date(endDate);

        if (
            Number.isNaN(parsedStartDate.getTime()) ||
            Number.isNaN(parsedEndDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project dates!"
            });
        }

        if (parsedEndDate < parsedStartDate) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be earlier than start date."
            });
        }


        // 5. Validate Team Lead



        // 6. Create project
        const project = await Project.create({
            name: name.trim(),
            description,
            estimatedHours,
            startDate: parsedStartDate,
            endDate: parsedEndDate,
            manager,
            teamLead: null
        });


        // 7. Return response
        return res.status(201).json({
            success: true,
            message: "Project created successfully!",
            project
        });


    } catch (error) {

        if (error.name === "ValidationError") {
            const validationErrors = {};

            for (const field in error.errors) {
                validationErrors[field] = error.errors[field].message;
            }

            return res.status(400).json({
                success: false,
                errors: validationErrors
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID or data format."
            });
        }

        console.error("Create Project Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// GET ALL PROJECTS
// ==========================================

export const getAllProjects = async (req, res) => {
    try {

        // 1. Get logged-in user's information
        const { id, role } = req.user;


        // 2. Prepare filter
        const filter = {
            isActive: true
        };
        


        // 3. Manager: Get projects managed by them
        if (role === "manager") {

            filter.manager = id;

        }


        // 4. TL: Get projects assigned to them
        else if (role === "tl") {

            filter.teamLead = id;

        }


        // 5. Employee: Get projects in which they have tasks
        else if (role === "employee") {

            const employeeTasks = await Task.find({
                employee: id
            }).select("project");

            const projectIds = employeeTasks.map(task => task.project);

            filter._id = {
                $in: projectIds
            };

        }


        // 6. Reject unknown roles
        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view projects!"
            });
        }


        // 7. Fetch projects
        const projects = await Project.find(filter)
            .populate("manager", "name email")
            .populate("teamLead", "name email");


        // 8. Return response
        return res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });


    } catch (error) {

        console.error("Get All Projects Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// GET PROJECT BY ID
// ==========================================

export const getProjectById = async (req, res) => {
    try {

        // 1. Get logged-in user information
        const { id, role } = req.user;


        // 2. Find project
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 3. Check Manager access
        if (role === "manager") {

            if (project.manager.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not manage this project!"
                });
            }

        }


        // 4. Check TL access
        else if (role === "tl") {

            if (project.teamLead?.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "This project is not assigned to you!"
                });
            }

        }


        // 5. Check Employee access
        else if (role === "employee") {

            const employeeTask = await Task.findOne({
                project: project._id,
                employee: id
            });

            if (!employeeTask) {
                return res.status(403).json({
                    success: false,
                    message: "You are not assigned to this project!"
                });
            }

        }


        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this project!"
            });
        }


        // 6. Populate references
        await project.populate("manager", "name email");
        await project.populate("teamLead", "name email");


        // 7. Return response
        return res.status(200).json({
            success: true,
            project
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID!"
            });
        }

        console.error("Get Project By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// UPDATE PROJECT
// ==========================================

export const updateProject = async (req, res) => {
    try {

        // 1. Allowed fields
        const allowedFields = [
            "name",
            "description",
            "estimatedHours",
            "startDate",
            "endDate"
        ];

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


        // 4. Find existing project
        const existingProject = await Project.findById(req.params.id);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        if (!existingProject.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot update an inactive project!"
            });
        }


        // 5. Check Manager ownership
        if (existingProject.manager.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this project!"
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
                    message: "Project name cannot be empty!"
                });
            }

            updateData.name = updateData.name.trim();
        }


        // 7. Validate estimated hours
        if (updateData.estimatedHours !== undefined) {

            if (
                typeof updateData.estimatedHours !== "number" ||
                !Number.isFinite(updateData.estimatedHours) ||
                updateData.estimatedHours < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Estimated hours must be at least 1."
                });
            }


            // Calculate currently allocated hours
            const projectTasks = await Task.find({
                project: existingProject._id,
                isActive: true
            }).select("allocatedHours");

            let totalAllocatedHours = 0;

            for (const task of projectTasks) {
                totalAllocatedHours += task.allocatedHours;
            }


            // Prevent estimated hours from becoming
            // lower than existing allocations
            if (updateData.estimatedHours < totalAllocatedHours) {
                return res.status(400).json({
                    success: false,
                    message: "Estimated hours cannot be lower than already allocated hours.",
                    allocatedHours: totalAllocatedHours,
                    requestedHours: updateData.estimatedHours
                });
            }
        }


        // 8. Validate description
        if (
            updateData.description !== undefined &&
            typeof updateData.description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Description must be a string!"
            });
        }


        // 9. Validate final dates
        const finalStartDate = updateData.startDate !== undefined
            ? new Date(updateData.startDate)
            : existingProject.startDate;

        const finalEndDate = updateData.endDate !== undefined
            ? new Date(updateData.endDate)
            : existingProject.endDate;


        if (
            Number.isNaN(finalStartDate.getTime()) ||
            Number.isNaN(finalEndDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project dates!"
            });
        }


        if (finalEndDate < finalStartDate) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be earlier than start date!"
            });
        }


        if (updateData.startDate !== undefined) {
            updateData.startDate = finalStartDate;
        }

        if (updateData.endDate !== undefined) {
            updateData.endDate = finalEndDate;
        }


        // 10. Update project
        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );


        // 11. Return response
        return res.status(200).json({
            success: true,
            message: "Project updated successfully!",
            project: updatedProject
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update Project Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// DELETE PROJECT (SOFT DELETE)
// ==========================================

export const deleteProject = async (req, res) => {
    try {

        // 1. Find project
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Project is already deactivated!"
            });
        }


        // 2. Check Manager ownership
        if (project.manager.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to deactivate this project!"
            });
        }


        // 3. Soft delete
        project.isActive = false;

        await project.save();


        // 4. Return response
        return res.status(200).json({
            success: true,
            message: "Project deactivated successfully!",
            project
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID!"
            });
        }

        console.error("Delete Project Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


export const assignTeamLead = async (req, res) => {
    try {

        // 1. Get Manager identity and selected TL
        const managerId = req.user.id;
        const { teamLead } = req.body;


        // 2. Validate required field
        if (!teamLead) {
            return res.status(400).json({
                success: false,
                message: "Team Lead ID is required!"
            });
        }


        // 3. Find project
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 4. Check project status
        if (!project.isActive || project.status === "Completed") {
            return res.status(400).json({
                success: false,
                message: "Cannot assign a TL to an inactive or completed project!"
            });
        }


        // 5. Verify Manager ownership
        if (project.manager.toString() !== managerId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to assign a TL to this project!"
            });
        }


        // 6. Find selected TL
        const tlUser = await User.findById(teamLead);

        if (!tlUser) {
            return res.status(404).json({
                success: false,
                message: "Team Lead not found!"
            });
        }


        // 7. Validate TL role
        if (tlUser.role !== "tl") {
            return res.status(400).json({
                success: false,
                message: "The selected user is not a Team Lead!"
            });
        }


        // 8. Check TL account status
        if (!tlUser.isActive) {
            return res.status(400).json({
                success: false,
                message: "This Team Lead account is inactive!"
            });
        }


        // 9. Verify that this Manager created the TL
        if (tlUser.createdBy?.toString() !== managerId) {
            return res.status(403).json({
                success: false,
                message: "You can only assign Team Leads created by you!"
            });
        }


        // 10. Check existing assignment
        if (project.teamLead?.toString() === teamLead.toString()) {
            return res.status(400).json({
                success: false,
                message: "This Team Lead is already assigned to the project!"
            });
        }


        // 11. Assign TL
        project.teamLead = tlUser._id;

        await project.save();


        // 12. Populate project information
        await project.populate("manager", "name email");
        await project.populate("teamLead", "name email");


        // 13. Return response
        return res.status(200).json({
            success: true,
            message: "Team Lead assigned successfully!",
            project
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project or Team Lead ID!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Assign Team Lead Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

// ==========================================
// UPDATE PROJECT STATUS
// ==========================================

export const updateProjectStatus = async (req, res) => {
    try {

        // 1. Get Manager identity and requested status
        const managerId = req.user.id;
        const { status } = req.body;


        // 2. Validate requested status
        const allowedStatuses = [
            "Pending",
            "Accepted",
            "Active",
            "Completed",
            "On Hold"
        ];

        if (!status || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project status! only Pending,Accepted,Active,Completed,On Hold"
            });
        }


        // 3. Find project
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 4. Check whether project is active
        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot change the status of an inactive project!"
            });
        }


        // 5. Check Manager ownership
        if (project.manager.toString() !== managerId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to change this project's status!"
            });
        }


        // 6. Define allowed status transitions
        const allowedTransitions = {
            "Pending": ["Accepted"],
            "Accepted": ["Active"],
            "Active": ["On Hold", "Completed"],
            "On Hold": ["Active"],
            "Completed": []
        };


        // 7. Check whether requested transition is allowed
        if (!allowedTransitions[project.status]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change project status from ${project.status} to ${status}!`
            });
        }


        // 8. Additional validation before activating project
        if (status === "Active") {

            // Check TL assignment
            if (!project.teamLead) {
                return res.status(400).json({
                    success: false,
                    message: "Assign a Team Lead before activating the project!"
                });                     
            }


            // Verify TL still exists and is active
            const teamLead = await User.findOne({
                _id: project.teamLead,
                role: "tl",
                isActive: true
            });

            if (!teamLead) {
                return res.status(400).json({
                    success: false,
                    message: "The assigned Team Lead is inactive or unavailable!"
                });
            }
        }


        // 9. Additional validation before completing project
        if (status === "Completed") {

            // Find unfinished active tasks
            const unfinishedTasks = await Task.find({
                project: project._id,
                isActive: true,
                status: { $ne: "Completed" }
            }).select("title status");


            if (unfinishedTasks.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot complete the project while unfinished tasks exist!",
                    unfinishedTasks
                });
            }


            // Check for blogs awaiting review or correction
            const pendingBlogs = await WorkBlog.find({
                project: project._id,
                isActive: true,
                status: { $in: ["Submitted", "Needs Correction"] }
            }).select("_id employee workDate status");


            if (pendingBlogs.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot complete the project while WorkBlogs are awaiting review or correction!",
                    pendingBlogs
                });
            }
        }


        // 10. Update project status
        project.status = status;

        await project.save();


        // 11. Return updated project
        await project.populate("manager", "name email");
        await project.populate("teamLead", "name email");


        return res.status(200).json({
            success: true,
            message: `Project status changed to ${status} successfully!`,
            project
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update Project Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};