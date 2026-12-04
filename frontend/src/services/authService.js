import api from "../api/client";

function storeAuthSession(data) {
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    localStorage.setItem("user", JSON.stringify(data.user));
}

// Register a new customer
export const registerUser = async (userData) => {
    const response = await api.post(
        "/accounts/register/",
        userData
    );

    return response.data;
};


// Login an existing user
export const loginUser = async (credentials) => {
    const response = await api.post(
        "/accounts/login/",
        credentials
    );

    storeAuthSession(response.data);
    return response.data;
};


// Login or register via Google ID token
export const googleLogin = async (credential) => {
    const response = await api.post("/accounts/google/", { credential });
    storeAuthSession(response.data);
    return response.data;
};


// Request password reset link
export const requestPasswordReset = async (email) => {
    const response = await api.post("/accounts/password-reset/", { email });
    return response.data;
};


// Confirm password reset with uid + token
export const confirmPasswordReset = async (payload) => {
    const response = await api.post("/accounts/password-reset/confirm/", payload);
    return response.data;
};


// Logout
export const logoutUser = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
};
