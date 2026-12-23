import express from "express";
import { createTask, getTasksByEmployee, getTasksByProject, getTaskById, deleteTaskById, updateTask } from "../controllers/taskController.js";
import { authenticateUser } from "../middleware/authenticateUser.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
const router = express.Router();

router.post(
    "/",
    authenticateUser,
    authorizeRoles("tl"),
    createTask
);

router.get(
    "/project/:projectId",
    authenticateUser,
    authorizeRoles("employee", "tl", "manager"),
    getTasksByProject
);

router.get(
    "/employee/:employeeId",
    authenticateUser,
    authorizeRoles("employee", "tl", "manager"),
    getTasksByEmployee
);

router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("employee", "tl", "manager"),
    getTaskById
);

router.patch(
    "/:id",
    authenticateUser,
    authorizeRoles("tl"),
    updateTask
);

router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("tl"),
    deleteTaskById
);

export default router;