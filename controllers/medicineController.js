const db = require('../config/db');

// Helper to determine expiry status
const getExpiryStatus = (expiryDate) => {
    const today = new Date();
    const expDate = new Date(expiryDate);
    const timeDiff = expDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff < 0) return 'expired';
    if (daysDiff <= 60) return 'near_expiry';
    return 'safe';
};

// @desc    Add a new medicine
// @route   POST /api/medicines
// @access  Private (Hospital)
const addMedicine = async (req, res) => {
    const {
        medicine_name,
        batch_number,
        manufacture_date,
        expiry_date,
        quantity,
        unit_type,
        tablets_per_strip
    } = req.body;

    if (!medicine_name || !batch_number || !manufacture_date || !expiry_date || !quantity || !unit_type) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Automatically check expiry
    const computedStatus = getExpiryStatus(expiry_date);
    if (computedStatus === 'expired') {
        return res.status(400).json({ message: 'Expired medicines cannot be donated' });
    }

    try {
        // Get Hospital ID from the authenticated user
        const hospitalQuery = await db.query('SELECT id FROM hospitals WHERE user_id = $1', [req.user.id]);
        if (hospitalQuery.rows.length === 0) {
            return res.status(404).json({ message: 'Hospital profile not found' });
        }
        const hospitalId = hospitalQuery.rows[0].id;

        const result = await db.query(
            `INSERT INTO medicines 
                (hospital_id, medicine_name, batch_number, manufacture_date, expiry_date, quantity, unit_type, tablets_per_strip, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'available') RETURNING *`,
            [hospitalId, medicine_name, batch_number, manufacture_date, expiry_date, quantity, unit_type, tablets_per_strip]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get medicines for specific hospital
// @route   GET /api/medicines/hospital
// @access  Private (Hospital)
const getHospitalMedicines = async (req, res) => {
    try {
        const hospitalQuery = await db.query('SELECT id FROM hospitals WHERE user_id = $1', [req.user.id]);
        if (hospitalQuery.rows.length === 0) return res.status(404).json({ message: 'Hospital profile not found' });

        const medicines = await db.query('SELECT * FROM medicines WHERE hospital_id = $1 ORDER BY created_at DESC', [hospitalQuery.rows[0].id]);

        // Dynamic expiry status attach
        const medsWithStatus = medicines.rows.map(m => ({
            ...m,
            expiry_category: getExpiryStatus(m.expiry_date)
        }));

        res.json(medsWithStatus);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all available medicines
// @route   GET /api/medicines
// @access  Private (NGO/Admin)
const getAvailableMedicines = async (req, res) => {
    try {
        const query = `
            SELECT m.*, h.name as hospital_name, h.latitude, h.longitude
            FROM medicines m
            JOIN hospitals h ON m.hospital_id = h.id
            WHERE m.status = 'available' AND m.quantity > 0
            ORDER BY m.expiry_date ASC
        `;
        const medicines = await db.query(query);

        const medsWithStatus = medicines.rows.map(m => ({
            ...m,
            expiry_category: getExpiryStatus(m.expiry_date)
        })).filter(m => m.expiry_category !== 'expired'); // Safety check

        res.json(medsWithStatus);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { addMedicine, getHospitalMedicines, getAvailableMedicines };
