const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default API_URL;
