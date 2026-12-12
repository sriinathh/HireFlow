import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem("hireflow-auth-v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      const token = parsed?.state?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // ignore parse errors
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      try {
        const raw = localStorage.getItem("hireflow-auth-v1");
        const parsed = raw ? JSON.parse(raw) : null;
        const refresh = parsed?.state?.refreshToken;
        if (refresh) {
          const { data } = await axios.post("/api/auth/refresh/", { refresh });
          if (data?.access && parsed?.state) {
            parsed.state.accessToken = data.access;
            localStorage.setItem("hireflow-auth-v1", JSON.stringify(parsed));
            original.headers.Authorization = `Bearer ${data.access}`;
            return api(original);
          }
        }
      } catch {
        localStorage.removeItem("hireflow-auth-v1");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
