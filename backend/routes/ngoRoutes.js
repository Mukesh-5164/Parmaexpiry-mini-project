const express = require('express');
const router = express.Router();
const {
    addInterest, getInterests, deleteInterest,
    getPickups, scheduleRoute, getRoutes,
    collectMedicine, getWarehouse,
    createCamp, getCamps,
    recordHandover, getBeneficiaries, getAuditLog,
    getCSRReport, getNGOStats
} = require('../controllers/ngoController');
const { protect } = require('../middleware/authMiddleware');

// ---------- NGO Interests (Medicine watch list) ----------
router.post('/interests', protect(['ngo']), addInterest);
router.get('/interests', protect(['ngo']), getInterests);
router.delete('/interests/:id', protect(['ngo']), deleteInterest);

// ---------- Stage 3: Pickup Loop & Route Scheduling ----------
router.get('/pickups', protect(['ngo']), getPickups);
router.post('/routes', protect(['ngo']), scheduleRoute);
router.get('/routes', protect(['ngo']), getRoutes);
router.post('/collect/:id', protect(['ngo']), collectMedicine);

// ---------- Stage 4: Warehouse Inventory ----------
router.get('/warehouse', protect(['ngo']), getWarehouse);

// ---------- Stage 5: Distribution Camps ----------
router.post('/camps', protect(['ngo']), createCamp);
router.get('/camps', protect(['ngo']), getCamps);

// ---------- Stage 6: Beneficiary Handover ----------
router.post('/beneficiaries', protect(['ngo']), recordHandover);
router.get('/beneficiaries', protect(['ngo']), getBeneficiaries);
router.get('/audit-log', protect(['ngo']), getAuditLog);

// ---------- Stage 7: CSR Reports & Stats ----------
router.get('/reports/csr/:hospitalId', protect(['ngo', 'hospital', 'admin']), getCSRReport);
router.get('/stats', protect(['ngo']), getNGOStats);

module.exports = router;
