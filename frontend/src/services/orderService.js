import api from "../api/client";

export const createOrder = async (orderData) => {
    const response = await api.post("/orders/", orderData);
    return response.data;
};

export const initiatePayment = async (orderData) => {
    const response = await api.post("/orders/payment/initiate/", orderData);
    return response.data; // { gateway_url, order_id, order_code }
};

export const getMyOrders = async () => {
    const response = await api.get("/orders/");
    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await api.delete(`/orders/${orderId}/cancel/`);
    return response.data;
};
