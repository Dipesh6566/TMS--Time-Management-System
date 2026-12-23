import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";



// CREATE TASK


export const createTask = async (req, res) => {
    try {

        // 1. Extract fields
        const {
            title,
            description,
            project,
            employee,
            allocatedHours
        } = req.body;

        const assignedBy = req.user.id;


        // 2. Check required fields
        if (
            !title ||
            !description ||
            !project ||
            !employee ||
            allocatedHours === undefined ||
            allocatedHours === null
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided."
            });
        }


        // 3. Validate allocated hours
        if (
            typeof allocatedHours !== "number" ||
            !Number.isFinite(allocatedHours) ||
            allocatedHours < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Allocated hours must be at least 1."
            });
        }


        // 4. Find project and employee
        const projectForTask = await Project.findById(project);

        const employeeForTask = await User.findById(employee);


        // 5. Validate project
        if (!projectForTask) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }

        if (!projectForTask.isActive) {
            return res.status(400).json({
                success: false,
                message: "Project is inactive. Cannot assign tasks."
            });
        }

        if (!["Accepted", "Active"].includes(projectForTask.status)) {
            return res.status(400).json({
                success: false,
                message: "Tasks can only be assigned to accepted or active projects."
            });
        }


        // 6. Validate employee
        if (!employeeForTask) {
            return res.status(404).json({
                success: false,
                message: "Employee not found!"
            });
        }

        if (employeeForTask.role !== "employee") {
            return res.status(400).json({
                success: false,
                message: "Tasks can only be assigned to employees."
            });
        }

        if (!employeeForTask.isActive) {
            return res.status(400).json({
                success: false,
                message: "Employee account is inactive."
            });
        }


        // 7. Check whether TL is assigned to this project
        if (
            !projectForTask.teamLead ||
            projectForTask.teamLead.toString() !== assignedBy
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned as the TL of this project!"
            });
        }


        // 8. Check whether employee is already assigned
        // to another active project

        const existingTasks = await Task.find({
            employee: employee,
            isActive: true,
            status: { $ne: "Completed" }
        });

        for (const existingTask of existingTasks) {

            if (existingTask.project.toString() !== project) {

                const existingProject = await Project.findById(existingTask.project);

                if (existingProject &&
                    existingProject.isActive &&
                    ["Accepted", "Active"].includes(existingProject.status)) {

                    return res.status(400).json({
                        success: false,
                        message: "Employee is already assigned to another active project!"
                    });
                }
            }
        }


        // 9. Calculate total allocated hours for project
        const existingProjectTasks = await Task.find({
            project: project,
            isActive: true
        });

        let totalAllocatedHours = 0;

        for (const task of existingProjectTasks) {
            totalAllocatedHours += task.allocatedHours;
        }


        // 10. Check project hour limit
        if (
            totalAllocatedHours + allocatedHours >
            projectForTask.estimatedHours
        ) {
            return res.status(400).json({
                success: false,
                message: "Total allocated hours cannot exceed project estimated hours.",
                estimatedHours: projectForTask.estimatedHours,
                alreadyAllocatedHours: totalAllocatedHours,
                requestedHours: allocatedHours,
                availableHours:
                    projectForTask.estimatedHours - totalAllocatedHours
            });
        }


        // 11. Create task
        const taskAllocated = await Task.create({
            title,
            description,
            project,
            employee,
            assignedBy,
            allocatedHours
        });


        // 12. Return response
        return res.status(201).json({
            success: true,
            message: "Task assigned to employee successfully!",
            task: taskAllocated
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID format."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Create Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// GET TASKS BY PROJECT

export const getTasksByProject = async (req, res) => {
    try {

        // 1. Get logged-in user's information
        const { id, role } = req.user;


        // 2. Find project
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 3. Check TL access
        if (role === "tl" &&
            project.teamLead?.toString() !== id) {

            return res.status(403).json({
                success: false,
                message: "You are not assigned to this project!"
            });
        }


        // 4. Check Manager access
        if (role === "manager" &&
            project.manager.toString() !== id) {

            return res.status(403).json({
                success: false,
                message: "You do not manage this project!"
            });
        }


        // 5. Prepare task filter
        const filter = {
            project: req.params.projectId,
            isActive: true
        };


        // 6. Employees can only see their own tasks
        if (role === "employee") {
            filter.employee = id;
        }

        else if (role !== "tl" && role !== "manager") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view these tasks!"
            });
        }


        // 7. Fetch tasks
        const tasksByProject = await Task.find(filter)
            .populate("employee", "name email")
            .populate("assignedBy", "name email");


        return res.status(200).json({
            success: true,
            count: tasksByProject.length,
            tasks: tasksByProject
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID."
            });
        }

        console.error("Get Tasks By Project Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};




// GET TASKS BY EMPLOYEE

export const getTasksByEmployee = async (req, res) => {
    try {

        // 1. Get logged-in user information
        const { id, role } = req.user;

        let employeeId = req.params.employeeId;


        // 2. Validate requested employee
        const employee = await User.findById(employeeId)
            .select("_id role");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found!"
            });
        }

        if (employee.role !== "employee") {
            return res.status(400).json({
                success: false,
                message: "The requested user is not an employee!"
            });
        }


        // 3. Employees can only request their own tasks
        if (role === "employee") {

            if (employeeId !== id) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view another employee's tasks!"
                });
            }

            employeeId = id;
        }


        // 4. Prepare task filter
        const filter = {
            employee: employeeId,
            isActive: true
        };


        // 5. TL can only view tasks from their projects
        if (role === "tl") {

            const projects = await Project.find({
                teamLead: id
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            filter.project = {
                $in: projectIds
            };

        }


        // 6. Manager can only view tasks from managed projects
        else if (role === "manager") {

            const projects = await Project.find({
                manager: id
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            filter.project = {
                $in: projectIds
            };

        }


        // 7. Reject unknown roles
        else if (role !== "employee") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view these tasks!"
            });
        }


        // 8. Fetch tasks
        const tasksByEmployee = await Task.find(filter)
            .populate("project", "name status")
            .populate("assignedBy", "name email");


        return res.status(200).json({
            success: true,
            count: tasksByEmployee.length,
            tasks: tasksByEmployee
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Employee ID."
            });
        }

        console.error("Get Tasks By Employee Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// GET TASK BY ID
// ==========================================

export const getTaskById = async (req, res) => {
    try {

        // 1. Get logged-in user information
        const { id, role } = req.user;


        // 2. Find task
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found!"
            });
        }


        // 3. Find its project
        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 4. Check employee ownership
        if (role === "employee") {

            if (task.employee.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this task!"
                });
            }

        }


        // 5. Check TL ownership
        else if (role === "tl") {

            if (project.teamLead?.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "This task does not belong to your assigned project!"
                });
            }

        }


        // 6. Check Manager ownership
        else if (role === "manager") {

            if (project.manager.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not manage this task's project!"
                });
            }

        }

        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this task!"
            });
        }


        // 7. Populate related information
        await task.populate("employee", "name email");
        await task.populate("assignedBy", "name email");
        await task.populate("project", "name estimatedHours status");


        // 8. Return response
        return res.status(200).json({
            success: true,
            task
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Task ID."
            });
        }

        console.error("Get Task By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// UPDATE TASK
// ==========================================

export const updateTask = async (req, res) => {
    try {

        // 1. Get allowed update fields
        const allowedFields = [
            "title",
            "description",
            "allocatedHours",
            "status"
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
                message: "No valid fields provided for update."
            });
        }


        // 4. Find existing task
        const existingTask = await Task.findById(req.params.id);

        if (!existingTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found!"
            });
        }


        if (!existingTask.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot update an inactive task."
            });
        }


        // 5. Find project and verify TL ownership
        const project = await Project.findById(existingTask.project);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot update tasks in an inactive project."
            });
        }

        if (project.teamLead?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update tasks for this project!"
            });
        }


        // 6. Validate allocated hours if being updated
        if (updateData.allocatedHours !== undefined) {

            if (
                typeof updateData.allocatedHours !== "number" ||
                !Number.isFinite(updateData.allocatedHours) ||
                updateData.allocatedHours < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Allocated hours must be at least 1."
                });
            }


            // Find other active tasks in the same project
            const projectTasks = await Task.find({
                project: existingTask.project,
                isActive: true,
                _id: { $ne: existingTask._id }
            });


            let totalAllocatedHours = 0;

            for (const task of projectTasks) {
                totalAllocatedHours += task.allocatedHours;
            }


            // Check project hour limit
            if (
                totalAllocatedHours + updateData.allocatedHours >
                project.estimatedHours
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Total allocated hours cannot exceed project estimated hours."
                });
            }
        }


        // 7. Update task
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );


        // 8. Return response
        return res.status(200).json({
            success: true,
            message: "Task updated successfully!",
            task: updatedTask
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Task ID."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};



// ==========================================
// DELETE TASK (SOFT DELETE)
// ==========================================

export const deleteTaskById = async (req, res) => {
    try {

        // 1. Find task
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found!"
            });
        }


        if (!task.isActive) {
            return res.status(400).json({
                success: false,
                message: "Task is already deactivated."
            });
        }


        // 2. Find project
        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }


        // 3. Verify project ownership
        if (project.teamLead?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to deactivate tasks for this project!"
            });
        }


        // 4. Deactivate task
        const deactivatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            {
                new: true,
                runValidators: true
            }
        );


        // 5. Return response
        return res.status(200).json({
            success: true,
            message: "Task deactivated successfully!",
            task: deactivatedTask
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Task ID."
            });
        }

        console.error("Delete Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};