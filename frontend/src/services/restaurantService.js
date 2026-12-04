import api from "../api/client";

export const getPublicRestaurants = async () => {
    const response = await api.get("/restaurants/public/");
    return response.data;
};

export const registerRestaurantOwner = async (data) => {
    const response = await api.post("/restaurants/register/", data);
    return response.data;
};

export const getMyRestaurant = async () => {
    const response = await api.get("/restaurants/me/");
    return response.data;
};

export const updateMyRestaurant = async (data) => {
    const response = await api.patch("/restaurants/me/", data);
    return response.data;
};

export const getRestaurantOrders = async () => {
    const response = await api.get("/restaurants/orders/");
    return response.data;
};

export const confirmRestaurantOrder = async (orderId, estimatedPrepMinutes) => {
    const payload = estimatedPrepMinutes
        ? { estimated_prep_minutes: estimatedPrepMinutes }
        : {};
    const response = await api.post(`/restaurants/orders/${orderId}/confirm/`, payload);
    return response.data;
};

export const prepareRestaurantOrder = async (orderId) => {
    const response = await api.post(`/restaurants/orders/${orderId}/prepare/`);
    return response.data;
};

export const readyRestaurantOrder = async (orderId) => {
    const response = await api.post(`/restaurants/orders/${orderId}/ready/`);
    return response.data;
};

export const declineRestaurantOrder = async (orderId) => {
    const response = await api.post(`/restaurants/orders/${orderId}/decline/`);
    return response.data;
};

export const getMenuItems = async () => {
    const response = await api.get("/restaurants/menu/");
    return response.data;
};

export const createMenuItem = async (itemData) => {
    const response = await api.post("/restaurants/menu/", itemData);
    return response.data;
};

export const updateMenuItem = async (itemId, itemData) => {
    const response = await api.patch(`/restaurants/menu/${itemId}/`, itemData);
    return response.data;
};

export const deleteMenuItem = async (itemId) => {
    const response = await api.delete(`/restaurants/menu/${itemId}/`);
    return response.data;
};

export const getRestaurantReviews = async (restaurantName) => {
    const response = await api.get('/restaurants/reviews/', {
        params: { restaurant_name: restaurantName },
    });
    return response.data;
};

export const submitRestaurantReview = async (payload) => {
    const response = await api.post('/restaurants/reviews/', payload);
    return response.data;
};
