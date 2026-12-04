import api from '../api/client';

export const registerRider = async (data) => {
  const response = await api.post('/deliveries/register/', data);
  return response.data;
};

export const getRiderOrders = async () => {
  const response = await api.get('/deliveries/orders/');
  return response.data;
};

export const acceptRiderOrder = async (orderId) => {
  const response = await api.post(`/deliveries/orders/${orderId}/accept/`);
  return response.data;
};

export const markRiderArrived = async (orderId) => {
  const response = await api.post(`/deliveries/orders/${orderId}/arrived/`);
  return response.data;
};

export const pickupRiderOrder = async (orderId) => {
  const response = await api.post(`/deliveries/orders/${orderId}/pickup/`);
  return response.data;
};

export const deliverRiderOrder = async (orderId) => {
  const response = await api.post(`/deliveries/orders/${orderId}/deliver/`);
  return response.data;
};
