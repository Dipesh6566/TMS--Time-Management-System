import { api } from "./api.js";

export const workBlogService = {
    getAllBlogs: () => {
        return api.get("/blogs");
    },

    reviewBlog: (id, reviewData) => {
        return api.patch(`/blogs/${id}/review`, reviewData);
    }
};