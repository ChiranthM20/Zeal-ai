import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Products endpoints
export const getProducts = async () => {
  try {
    const response = await apiClient.get('/products');
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};

export const getProduct = async (productId) => {
  try {
    const response = await apiClient.get(`/product/${productId}`);
    return response.data.data || null;
  } catch (error) {
    console.error(`Error fetching product ${productId}:`, error);
    return null;
  }
};

// Chat endpoints
export const sendChatMessage = async (message, productId = null) => {
  try {
    const response = await apiClient.post('/chat', {
      message,
      current_product_id: productId,
    });
    return response.data.data || {};
  } catch (error) {
    console.error('Error sending chat message:', error);
    return { response: 'Error processing message. Please try again.' };
  }
};

export const sendImageQuery = async (message, imageLabels = [], productId = null) => {
  try {
    const response = await apiClient.post('/image-query', {
      message,
      image_labels: imageLabels,
      current_product_id: productId,
    });
    return response.data.data || {};
  } catch (error) {
    console.error('Error sending image query:', error);
    return { response: 'Error with image. Please try again.' };
  }
};

export const sendLinkQuery = async (link, message = '') => {
  try {
    const response = await apiClient.post('/link-query', {
      link,
      message,
    });
    return response.data || {};
  } catch (error) {
    console.error('Error querying link:', error);
    return { error: 'Invalid product link' };
  }
};

export default apiClient;
