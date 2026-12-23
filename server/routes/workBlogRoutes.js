import express from "express";

import {
    createBlog,
    getBlogs,
    getBlogById,
    updateBlog,
    reviewBlog,
    deleteBlog
} from "../controllers/workBlogController.js";

import { authenticateUser } from "../middleware/authenticateUser.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";


const router = express.Router();

router.post(
    "/",
    authenticateUser,
    authorizeRoles("employee"),
    createBlog
);

router.get(
    "/",
    authenticateUser,
    authorizeRoles("employee", "tl", "manager"),
    getBlogs
);

router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("employee", "tl", "manager"),
    getBlogById
);

router.patch(
    "/:id/review",
    authenticateUser,
    authorizeRoles("tl"),
    reviewBlog
);

router.patch(
    "/:id",
    authenticateUser,
    authorizeRoles("employee"),
    updateBlog
);

router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("employee"),
    deleteBlog
);

export default router;