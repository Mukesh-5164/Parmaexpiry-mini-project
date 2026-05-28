import { api } from './api';

export const authService = {
    login: async (email, password) => {
        const data = await api.post('/auth/login', { email, password }, false);
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.role);
        localStorage.setItem('user', JSON.stringify(data));
        return data;
    },

    register: async (userData) => {
        // userData requires: email, password, role, name, address, latitude, longitude, contact_number, specialization (if ngo)
        const data = await api.post('/auth/register', userData, false);
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.role);
        localStorage.setItem('user', JSON.stringify(data));
        return data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('user');
        window.location.href = '/';
    },

    getProfile: async () => {
        return await api.get('/auth/profile');
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },

    getRole: () => {
        return localStorage.getItem('userRole');
    },

    fetchNgos: async () => {
        return await api.get('/auth/ngos', {}, false);
    }
};
