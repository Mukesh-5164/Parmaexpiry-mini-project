const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthToken = () => {
    // We will simulate storing JWT in localStorage for the frontend session
    return localStorage.getItem('token');
};

const handleResponse = async (response) => {
    if (!response.ok) {
        let errMessage = 'API Error';
        try {
            const errData = await response.json();
            errMessage = errData.message || errData.error || errMessage;
        } catch (e) { }
        throw new Error(errMessage);
    }
    return response.json();
};

export const api = {
    post: async (endpoint, data, requireAuth = true) => {
        const headers = { 'Content-Type': 'application/json' };
        if (requireAuth) {
            const token = getAuthToken();
            if (token) headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    get: async (endpoint, requireAuth = true) => {
        const headers = { 'Content-Type': 'application/json' };
        if (requireAuth) {
            const token = getAuthToken();
            if (token) headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'GET',
            headers
        });
        return handleResponse(response);
    },

    delete: async (endpoint, requireAuth = true) => {
        const headers = { 'Content-Type': 'application/json' };
        if (requireAuth) {
            const token = getAuthToken();
            if (token) headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'DELETE',
            headers
        });
        return handleResponse(response);
    },

    analyzeImage: async (imageFile) => {
        const formData = new FormData();
        formData.append('file', imageFile);

        const response = await fetch('http://localhost:8001/analyze-medicine', {
            method: 'POST',
            body: formData
        });
        return handleResponse(response);
    }
};
