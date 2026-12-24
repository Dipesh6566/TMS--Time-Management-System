import { api } from "./api.js";

export const userService = {
  getAllUsers: () => {
    return api.get("/users");
  },

  getUserById: (id) => {
    return api.get(`/users/${id}`);
  },

  getTeamLeads: () => {
    return api.get("/users/team-leads");
  },

  createUser: (userData) => {
    return api.post("/users", userData);
  },

  deactivateUser: (id) => {
    return api.delete(`/users/${id}`);
  }
};
