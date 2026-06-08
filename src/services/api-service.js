import toast from 'react-hot-toast';
import { config } from '@/config';
import { getAuthToken } from '@/services/auth-service';
const API_BASE_URL = config.API_BASE_URL;


// Reusable API request function
const apiRequest = async (url, method = 'GET', data = null, customHeaders = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getAuthToken()}`, // Attach auth token
    ...customHeaders, // Allow custom headers
  };

  const options = {
    method,
    headers,
    ...(data && { body: JSON.stringify(data) }), // Attach body if needed
  };

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, options);

    if (!response.ok) {
      const errorData = await response.json(); // Parse error message
      throw new Error(errorData.message || `HTTP Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error(`API Error [${method} ${url}]:`, error.message);
    toast.error(error.message || 'Something went wrong!');
    throw error; // Re-throw to handle errors in components
  }
};

// API Service with methods for all requests
const apiService = {
  get: (url, headers = {}) => apiRequest(url, 'GET', null, headers),
  post: (url, data, headers = {}) => apiRequest(url, 'POST', data, headers),
  put: (url, data, headers = {}) => apiRequest(url, 'PUT', data, headers),
  patch: (url, data, headers = {}) => apiRequest(url, 'PATCH', data, headers),
  delete: (url, headers = {}) => apiRequest(url, 'DELETE', null, headers),
};

export default apiService;
