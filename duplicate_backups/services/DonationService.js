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
}

export const donationService = new DonationService();
