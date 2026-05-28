import { api } from './api';

class DonationService {
    // --- HOSPITAL METHODS ---
    async addMedicine(medicineData) {
        return await api.post('/medicines', medicineData);
    }

    async getHospitalMedicines() {
        return await api.get('/medicines/hospital');
    }

    // --- NGO METHODS ---
    async getAvailableMedicines() {
        return await api.get('/medicines');
    }

    async createRequest(medicineName, requestedQuantity) {
        return await api.post('/requests', {
            medicine_name: medicineName,
            requested_quantity: parseInt(requestedQuantity, 10)
        });
    }

    async getNgoRequests() {
        return await api.get('/requests/ngo');
    }

    // --- ADMIN METHODS ---
    async getAdminStats() {
        return await api.get('/requests/stats');
    }

    // --- PHASE 2: INTERESTS & NOTIFICATIONS ---
    async getInterests() {
        return await api.get('/ngo/interests');
    }

    async addInterest(interestData) {
        return await api.post('/ngo/interests', interestData);
    }

    async deleteInterest(id) {
        return await api.delete(`/ngo/interests/${id}`);
    }

    async getNotifications() {
        return await api.get('/notifications');
    }

    async markNotificationRead(id) {
        return await api.put(`/notifications/${id}/read`);
    }

    // --- PHASE 3: PICKUPS & FULFILMENT ---
    async getPickups() {
        return await api.get('/ngo/pickups');
    }

    async collectMedicine(id) {
        return await api.post(`/ngo/collect/${id}`);
    }

    // --- PHASE 4: WAREHOUSE ---
    async getWarehouse() {
        return await api.get('/ngo/warehouse');
    }

    // --- PHASE 5: DISTRIBUTION CAMPS ---
    async createCamp(campData) {
        return await api.post('/ngo/camps', campData);
    }

    async getCamps() {
        return await api.get('/ngo/camps');
    }

    // --- PHASE 6: BENEFICIARIES & AUDIT LOG ---
    async recordHandover(handoverData) {
        return await api.post('/ngo/beneficiaries', handoverData);
    }

    async getBeneficiaries() {
        return await api.get('/ngo/beneficiaries');
    }

    async getAuditLog() {
        return await api.get('/ngo/audit-log');
    }

    // --- PHASE 7: STATS ---
    async getNgoStats() {
        return await api.get('/ngo/stats');
    }
}

export const donationService = new DonationService();
