const express = require('express');
const router = express.Router();
const { addMedicine, getHospitalMedicines, getAvailableMedicines } = require('../controllers/medicineController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect(['hospital', 'ngo', 'admin']), addMedicine);
router.get('/hospital', protect(['hospital']), getHospitalMedicines);
router.get('/', protect(['ngo', 'admin', 'hospital']), getAvailableMedicines);

module.exports = router;
