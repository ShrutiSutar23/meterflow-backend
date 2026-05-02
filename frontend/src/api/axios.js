import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api/v1', // Backend URL according to main.py
});

// Request interceptor: Har request mein token automatic add karne ke liye
// api.interceptors.request.use((config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//         config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
// });

// export default api;

import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api/v1',
});

api.interceptors.request.use((config) => {
    // Key ko 'token' se badal kar 'mf_access_token' kar do
    const token = localStorage.getItem('mf_access_token'); 
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;