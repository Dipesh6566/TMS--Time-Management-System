import WorkBlog from "../models/WorkBlog.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";


export const createBlog = async (req, res) => {
    try {

        // 1. Extract required fields
        const employee = req.user.id;
        const { project, workDate, entries } = req.body;


        // 2. Check required fields
        if (!employee || !project || !workDate || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Employee, project, work date and at least one task entry are required!"
            });
        }


        // 3. Validate work date format (YYYY-MM-DD)
        if (typeof workDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(workDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid work date format. Use YYYY-MM-DD."
            });
        }

        const normalizedWorkDate = new Date(`${workDate}T00:00:00.000Z`);

        if (Number.isNaN(normalizedWorkDate.getTime()) ||
            normalizedWorkDate.toISOString().slice(0, 10) !== workDate) {

            return res.status(400).json({
                success: false,
                message: "Invalid work date!"
            });
        }


        // 4. Validate individual task entries
        const taskIds = new Set();
        const cleanedEntries = [];

        for (const entry of entries) {

            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task entry!"
                });
            }

            const { task, hoursWorked, workDescription, progress } = entry;

            if (!task || hoursWorked === undefined || !workDescription || progress === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "Every entry must contain task, hours worked, work description and progress!"
                });
            }

            if (typeof hoursWorked !== "number" || !Number.isFinite(hoursWorked) || hoursWorked < 0.1) {
                return res.status(400).json({
                    success: false,
                    message: "Hours worked must be a valid positive number!"
                });
            }

            if (typeof workDescription !== "string" || !workDescription.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Work description cannot be empty!"
                });
            }

            if (typeof progress !== "number" || !Number.isFinite(progress) || progress < 0 || progress > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Progress must be between 0 and 100!"
                });
            }


            // Check for duplicate task entries
            const taskId = task.toString().toLowerCase();

            if (taskIds.has(taskId)) {
                return res.status(400).json({
                    success: false,
                    message: "The same task cannot appear twice in one daily blog!"
                });
            }

            taskIds.add(taskId);


            // Keep only the fields allowed in an entry
            cleanedEntries.push({
                task,
                hoursWorked,
                workDescription: workDescription.trim(),
                progress
            });
        }


        // 6. Validate project
        const projectData = await Project.findById(project);

        if (!projectData) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }

        if (!projectData.isActive || projectData.status !== "Active") {
            return res.status(400).json({
                success: false,
                message: "WorkBlogs can only be submitted for active projects!"
            });
        }


        // 7. Check whether work date falls within project dates
        const projectStartDate = new Date(projectData.startDate);
        projectStartDate.setUTCHours(0, 0, 0, 0);

        const projectEndDate = new Date(projectData.endDate);
        projectEndDate.setUTCHours(0, 0, 0, 0);

        if (normalizedWorkDate < projectStartDate || normalizedWorkDate > projectEndDate) {
            return res.status(400).json({
                success: false,
                message: "Work date must fall within the project's start and end dates!"
            });
        }


        // 8. Validate every task
        for (const entry of cleanedEntries) {

            const taskData = await Task.findById(entry.task);

            if (!taskData) {
                return res.status(404).json({
                    success: false,
                    message: "One of the tasks was not found!"
                });
            }

            if (!taskData.isActive || taskData.status === "Completed") {
                return res.status(400).json({
                    success: false,
                    message: "Work cannot be reported against an inactive or completed task!"
                });
            }

            if (taskData.employee.toString() !== employee.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot submit work for another employee's task!"
                });
            }

            if (taskData.project.toString() !== project.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "The selected task does not belong to this project!"
                });
            }
        }


        // 9. Check whether a daily blog already exists
        const existingBlog = await WorkBlog.findOne({
            employee,
            project,
            workDate: normalizedWorkDate,
            isActive: true
        });

        if (existingBlog) {
            return res.status(409).json({
                success: false,
                message: "A daily blog has already been submitted for this project!"
            });
        }


        // 10. Create WorkBlog
        const newBlog = await WorkBlog.create({
            employee,
            project,
            workDate: normalizedWorkDate,
            entries: cleanedEntries
        });


        // 11. Send response
        return res.status(201).json({
            success: true,
            message: "WorkBlog submitted successfully!",
            blog: newBlog
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A daily blog already exists for this employee and project!"
            });
        }

        console.error("Create WorkBlog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

export const getBlogs = async (req, res) => {
    try {

        // 1. Get the logged-in user's ID and role
        const { id, role } = req.user;

        // 2. Prepare the filter
        let filter = {
            isActive: true
        };


        // 3. Employee: Fetch only their own blogs
        if (role === "employee") {

            filter.employee = id;

        }


        // 4. TL: Fetch blogs from projects assigned to them
        else if (role === "tl") {

            const projects = await Project.find({
                teamLead: id
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            filter.project = {
                $in: projectIds
            };

        }


        // 5. Manager: Fetch blogs from projects managed by them
        else if (role === "manager") {

            const projects = await Project.find({
                manager: id
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            filter.project = {
                $in: projectIds
            };

        }


        // 6. Reject any unrecognized role
        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view blogs!"
            });
        }


        // 7. Fetch blogs using the prepared filter
        const blogs = await WorkBlog.find(filter)
            .populate("employee", "name email")
            .populate("project", "name status")
            .populate("entries.task", "title status allocatedHours")
            .populate("reviewedBy", "name email")
            .sort({ workDate: -1, createdAt: -1 });


        // 8. Return response
        return res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });


    } catch (error) {

        console.error("Get Blogs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });

    }
};

export const getBlogById = async (req, res) => {
    try {

        // 1. Get logged-in user's ID and role
        const { id, role } = req.user;


        // 2. Find the requested blog
        const blog = await WorkBlog.findOne({
            _id: req.params.id,
            isActive: true
        })
            .populate("employee", "name email")
            .populate({
                path: "project",
                select: "name status teamLead manager"
            })
            .populate("entries.task", "title status allocatedHours")
            .populate("reviewedBy", "name email");


        // 3. Check whether the blog exists
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "WorkBlog not found!"
            });
        }


        // 4. Check employee access
        if (role === "employee") {

            if (blog.employee._id.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this blog!"
                });
            }

        }


        // 5. Check TL access
        else if (role === "tl") {

            if (blog.project.teamLead.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "This blog does not belong to your assigned project!"
                });
            }

        }


        // 6. Check Manager access
        else if (role === "manager") {

            if (blog.project.manager.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: "This blog does not belong to a project managed by you!"
                });
            }

        }


        // 7. Reject unknown roles
        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view blogs!"
            });
        }


        // 8. Return blog
        return res.status(200).json({
            success: true,
            blog
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID!"
            });
        }

        console.error("Get Blog By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });

    }
};

export const updateBlog = async (req, res) => {
    try {

        // 1. Extract required fields
        // employee is temporary until JWT authentication is implemented
        const employee = req.user.id;
        const { entries } = req.body;


        // 2. Check required fields
        if (!employee || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Employee and at least one task entry are required!"
            });
        }


        // 3. Find the blog
        const blog = await WorkBlog.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "WorkBlog not found!"
            });
        }

        // 5. Check blog ownership
        if (blog.employee.toString() !== employee.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot update another employee's blog!"
            });
        }


        // 6. Check whether blog is editable
        if (!["Submitted", "Needs Correction"].includes(blog.status)) {
            return res.status(400).json({
                success: false,
                message: "Approved blogs cannot be edited!"
            });
        }


        // 7. Validate task entries
        const taskIds = new Set();
        const cleanedEntries = [];

        for (const entry of entries) {

            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task entry!"
                });
            }

            const { task, hoursWorked, workDescription, progress } = entry;

            if (!task || hoursWorked === undefined || !workDescription || progress === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "Every entry must contain task, hours worked, work description and progress!"
                });
            }

            if (typeof hoursWorked !== "number" || !Number.isFinite(hoursWorked) || hoursWorked < 0.1) {
                return res.status(400).json({
                    success: false,
                    message: "Hours worked must be a valid positive number!"
                });
            }

            if (typeof workDescription !== "string" || !workDescription.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Work description cannot be empty!"
                });
            }

            if (typeof progress !== "number" || !Number.isFinite(progress) || progress < 0 || progress > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Progress must be between 0 and 100!"
                });
            }


            // Check duplicate tasks
            const taskId = task.toString().toLowerCase();

            if (taskIds.has(taskId)) {
                return res.status(400).json({
                    success: false,
                    message: "The same task cannot appear twice in one daily blog!"
                });
            }

            taskIds.add(taskId);


            // Validate task ownership and project
            const taskData = await Task.findById(task);

            if (!taskData) {
                return res.status(404).json({
                    success: false,
                    message: "One of the tasks was not found!"
                });
            }

            if (!taskData.isActive) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot report against an inactive task!"
                });
            }

            if (taskData.employee.toString() !== employee.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot report work against another employee's task!"
                });
            }

            if (taskData.project.toString() !== blog.project.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "Task does not belong to this blog's project!"
                });
            }


            // Keep only permitted fields
            cleanedEntries.push({
                task,
                hoursWorked,
                workDescription: workDescription.trim(),
                progress
            });
        }


        // 8. Update blog entries
        blog.entries = cleanedEntries;

        // Resubmit for TL review
        blog.status = "Submitted";

        await blog.save();


        // 9. Return response
        return res.status(200).json({
            success: true,
            message: "WorkBlog updated and resubmitted successfully!",
            blog
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update WorkBlog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


export const reviewBlog = async (req, res) => {
    try {

        // 1. Extract review information
        // teamLead is temporary until JWT is implemented
        const teamLead = req.user.id;
        const { status, reviewComment } = req.body;


        // 2. Validate required fields
        if (!teamLead || !status) {
            return res.status(400).json({
                success: false,
                message: "Team Lead and review status are required!"
            });
        }


        // 3. Check valid review status
        if (!["Approved", "Needs Correction"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review status!"
            });
        }


        // 4. Require a comment when requesting corrections
        if (status === "Needs Correction" &&
            (typeof reviewComment !== "string" || !reviewComment.trim())) {

            return res.status(400).json({
                success: false,
                message: "A review comment is required when requesting corrections!"
            });
        }


        // 5. Find the blog
        const blog = await WorkBlog.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "WorkBlog not found!"
            });
        }


        // 6. Check blog status
        if (blog.status !== "Submitted") {
            return res.status(400).json({
                success: false,
                message: "Only submitted blogs can be reviewed!"
            });
        }


        // 7. Validate Team Lead



        // 8. Check whether this TL is assigned to the blog's project
        const projectData = await Project.findById(blog.project);

        if (!projectData) {
            return res.status(404).json({
                success: false,
                message: "Project not found!"
            });
        }

        if (projectData.teamLead?.toString() !== teamLead.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not the assigned Team Lead for this project!"
            });
        }


        // 9. Update review information
        blog.status = status;
        blog.reviewedBy = teamLead;
        blog.reviewComment = typeof reviewComment === "string"
            ? reviewComment.trim()
            : "";
        blog.reviewedAt = new Date();


        await blog.save();


        // 10. Return response
        return res.status(200).json({
            success: true,
            message: `WorkBlog ${status.toLowerCase()} successfully!`,
            blog
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided!"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Review WorkBlog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


export const deleteBlog = async (req, res) => {
    try {

        // 1. Get employee ID
        // Temporary until JWT authentication
        const employee = req.user.id;


        // 2. Find the blog
        const blog = await WorkBlog.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "WorkBlog not found!"
            });
        }


        // 3. Validate employee



        // 4. Check ownership
        if (blog.employee.toString() !== employee.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot withdraw another employee's blog!"
            });
        }


        // 5. Check whether blog can be withdrawn
        if (blog.status !== "Submitted") {
            return res.status(400).json({
                success: false,
                message: "Only submitted blogs can be withdrawn!"
            });
        }


        // 6. Soft delete
        blog.isActive = false;

        await blog.save();


        // 7. Return response
        return res.status(200).json({
            success: true,
            message: "WorkBlog withdrawn successfully!"
        });


    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided!"
            });
        }

        console.error("Delete WorkBlog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};