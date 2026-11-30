import api from "../api/client";

export const createOrder = async (orderData) => {
    const response = await api.post("/orders/", orderData);
    return response.data;
};

export const getMyOrders = async () => {
    const response = await api.get("/orders/");
    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await api.delete(`/orders/${orderId}/cancel/`);
    return response.data;
};
