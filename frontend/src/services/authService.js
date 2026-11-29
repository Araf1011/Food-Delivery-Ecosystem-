import api from "../api/client";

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

    // Save JWT tokens
    localStorage.setItem(
        "access_token",
        response.data.access
    );

    localStorage.setItem(
        "refresh_token",
        response.data.refresh
    );

    // Save basic user information
    localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
    );

    return response.data;
};


// Logout
export const logoutUser = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
};
