import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

const PUBLIC_ENDPOINTS = [
    "/accounts/register/",
    "/accounts/login/",
    "/accounts/token/refresh/",
    "/restaurants/register/",
    "/restaurants/public/",
];

// Attach JWT token to every protected request
api.interceptors.request.use(
    (config) => {
        const isPublic = PUBLIC_ENDPOINTS.some((path) =>
            config.url?.includes(path)
        );
        const accessToken = localStorage.getItem("access_token");

        if (
            !isPublic &&
            accessToken &&
            accessToken !== "undefined" &&
            accessToken !== "null"
        ) {
            config.headers["Authorization"] = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Auto-refresh token on 401, then retry original request once
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Only attempt refresh on 401, not for auth endpoints, and only once
        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !PUBLIC_ENDPOINTS.some((p) => originalRequest.url?.includes(p))
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers["Authorization"] = `Bearer ${token}`;
                        return api(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = localStorage.getItem("refresh_token");
            if (!refreshToken || refreshToken === "undefined" || refreshToken === "null") {
                isRefreshing = false;
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("user");
                window.dispatchEvent(new Event("foodly:auth-expired"));
                return Promise.reject(error);
            }

            try {
                const res = await axios.post("/api/accounts/token/refresh/", {
                    refresh: refreshToken,
                });
                const newAccess = res.data.access;
                localStorage.setItem("access_token", newAccess);
                if (res.data.refresh) {
                    localStorage.setItem("refresh_token", res.data.refresh);
                }
                api.defaults.headers.common["Authorization"] = `Bearer ${newAccess}`;
                originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
                processQueue(null, newAccess);
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                // Refresh also failed — clear tokens and user session
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("user");
                window.dispatchEvent(new Event("foodly:auth-expired"));
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;
