import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js"
import taskRoutes from "./routes/taskRoutes.js"
import workBlogRoutes from "./routes/workBlogRoutes.js"
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";

await connectDB();
const app = express();


app.use(cors({
    origin: "https://tms-frontend-lake-alpha.vercel.app",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/blogs", workBlogRoutes);
export default app;
