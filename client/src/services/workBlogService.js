import { api } from "./api.js";

export const workBlogService = {
    getAllBlogs: () => {
        return api.get("/blogs");
    },

    createBlog: (blogData) => {
        return api.post("/blogs", blogData);
    },

    updateBlog: (id, blogData) => {
        return api.patch(`/blogs/${id}`, blogData);
    },

    reviewBlog: (id, reviewData) => {
        return api.patch(`/blogs/${id}/review`, reviewData);
    },

    deleteBlog: (id) => {
        return api.delete(`/blogs/${id}`);
    }
};
