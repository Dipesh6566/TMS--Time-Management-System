const BASE_API_URL = import.meta.env.VITE_API_URL;

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_API_URL}${endpoint}`, {
    ...options,

    credentials: "include",

    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || "Somthing went Wrong!");

    error.status = response.status;
    throw error;
  }

  return data;
};

export const api = {
  get: (endpoint) => {
    return request(endpoint);
  },

  post: (endpoint, body) => {
    return request(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  patch: (endpoint, body) => {
    return request(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  delete: (endpoint) => {
    return request(endpoint, {
      method: "DELETE",
    });
  },
};
