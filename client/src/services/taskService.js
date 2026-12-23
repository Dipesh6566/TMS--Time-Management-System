import { api } from "./api.js";

export const taskService = {
  getTasksByProject: (projectId) => {
    return api.get(`/tasks/project/${projectId}`);
  },
  getTasksByEmployee: (employeeId) => {
    return api.get(`/tasks/employee/${employeeId}`);
  },
  createTask: (taskData) => {
    return api.post("/tasks", taskData);
  },
  updateTask: (id, taskData) => {
    return api.patch(`/tasks/${id}`, taskData);
  },

  deleteTask: (id) => {
    return api.delete(`/tasks/${id}`);
  },
};
