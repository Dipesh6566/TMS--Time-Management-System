import { api } from "./api.js";

export const projectService = {
  getAllProjects: () => {
    return api.get("/projects");
  },

  getProjectById: (id) => {
    return api.get(`/projects/${id}`);
  },
  

  createProject: (projectData) => {
    return api.post("/projects", projectData);
  },

  updateProject: (id, projectData) => {
    return api.patch(`/projects/${id}`, projectData);
  },

  assignTeamLead: (id, teamLead) => {
    return api.patch(`/projects/${id}/assign-tl`, {
      teamLead,
    });
  },

  updateProjectStatus: (id, status) => {
    return api.patch(`/projects/${id}/status`, {
      status,
    });
  },

  deleteProject: (id) => {
    return api.delete(`/projects/${id}`);
  },
};
