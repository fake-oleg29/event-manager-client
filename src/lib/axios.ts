import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";
const TOKEN_KEY = "accessToken";

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    // Не встановлюємо Content-Type для FormData - axios зробить це автоматично
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    if (typeof window !== "undefined") {
      const token = Cookies.get(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Логування для дебагу
    console.log("=== Axios Request ===");
    console.log("URL:", config.url);
    console.log("Method:", config.method);
    console.log("Data:", config.data);
    console.log("Content-Type:", config.headers["Content-Type"]);

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;
        if (currentPath !== "/login" && currentPath !== "/register") {
          Cookies.remove(TOKEN_KEY, { path: "/" });
          Cookies.remove("refreshToken", { path: "/" });
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);
