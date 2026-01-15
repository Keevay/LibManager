import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:30003',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors (optional but good practice)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check for 401/403 and maybe logout? The requirements say just redirect in ProtectedRoute, 
    // but globally handling it here is safer.
    // implementing logout on 401 is consistent.
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
       // Only if we are not already on login
       if (!window.location.pathname.startsWith('/login')) {
         // localStorage.removeItem('token');
         // window.location.href = '/login'; 
         // Leave this to ProtectedRoute to avoid infinite loops or conflicts
       }
    }
    return Promise.reject(error);
  }
);

export default client;
