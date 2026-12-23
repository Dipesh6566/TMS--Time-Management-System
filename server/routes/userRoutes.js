import express from "express";

import {
    createUser,
    getUser,
    getUserById,
    updateUser,
    deleteUser,
    getTeamLeads
} from "../controllers/userController.js";

import { authenticateUser } from "../middleware/authenticateUser.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();


router.post(
    "/",
    authenticateUser,
    authorizeRoles("manager", "tl"),
    createUser
);


router.get(
    "/",
    authenticateUser,
    authorizeRoles("manager", "tl"),
    getUser
);

router.get(
    "/team-leads",
    authenticateUser,
    authorizeRoles("manager"),
    getTeamLeads
);

router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("manager", "tl", "employee"),
    getUserById
);


router.patch(
    "/:id",
    authenticateUser,
    authorizeRoles("manager", "tl", "employee"),
    updateUser
);


router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("manager", "tl"),
    deleteUser
);




export default router;