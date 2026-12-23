import express from "express";

import {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject,
    assignTeamLead,
    updateProjectStatus
} from "../controllers/projectController.js";

import { authenticateUser } from "../middleware/authenticateUser.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

router.post(
    "/",
    authenticateUser,
    authorizeRoles("manager"),
    createProject
);


router.get(
    "/",
    authenticateUser,
    authorizeRoles("manager", "tl", "employee"),
    getAllProjects
);


router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("manager", "tl", "employee"),
    getProjectById
);


router.patch(
    "/:id",
    authenticateUser,
    authorizeRoles("manager"),
    updateProject
);

router.patch(
    "/:id/status",
    authenticateUser,
    authorizeRoles("manager"),
    updateProjectStatus
);

router.patch(
    "/:id/assign-tl",
    authenticateUser,
    authorizeRoles("manager"),
    assignTeamLead
);

router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("manager"),
    deleteProject
);


export default router;