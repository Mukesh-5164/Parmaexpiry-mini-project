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
        let hospitalId;
        const hospitalQuery = await db.query('SELECT id FROM hospitals WHERE user_id = $1', [req.user.id]);

        if (hospitalQuery.rows.length === 0) {
            // Check if there is an existing 'Public' hospital or just use the first available one for demo
            const anyHospital = await db.query('SELECT id FROM hospitals LIMIT 1');
            if (anyHospital.rows.length === 0) {
                return res.status(404).json({ message: 'No donor profile found in system' });
            }
            hospitalId = anyHospital.rows[0].id;
        } else {
            hospitalId = hospitalQuery.rows[0].id;
        }

        const result = await db.query(
            `INSERT INTO medicines 
                (hospital_id, medicine_name, batch_number, manufacture_date, expiry_date, quantity, unit_type, tablets_per_strip, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'available') RETURNING *`,
            [hospitalId, medicine_name, batch_number, manufacture_date, expiry_date, quantity, unit_type, tablets_per_strip]
        );

        // TRIGGER Phase 2: Threshold Check
        checkThresholdAndNotify(medicine_name, hospitalId);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('addMedicine error:', error);
        res.status(500).json({ message: 'Error adding medicine: ' + error.message });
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
        console.error('getHospitalMedicines error:', error);
        res.status(500).json({ message: 'Error fetching hospital medicines: ' + error.message });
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
        console.error('getAvailableMedicines error:', error);
        res.status(500).json({ message: 'Error fetching available medicines: ' + error.message });
    }
};

// Helper to notify NGOs if collective threshold is met
const checkThresholdAndNotify = async (medicineName, hospitalId) => {
    try {
        // Get adding hospital's coords
        const hQuery = await db.query('SELECT latitude, longitude FROM hospitals WHERE id = $1', [hospitalId]);
        if (hQuery.rows.length === 0) return;
        const { latitude, longitude } = hQuery.rows[0];

        // 1. Find NGOs interested in this medicine
        const interests = await db.query(`
            SELECT ni.*, n.user_id, n.latitude as n_lat, n.longitude as n_lon, n.name as ngo_name
            FROM ngo_interests ni
            JOIN ngos n ON ni.ngo_id = n.id
            WHERE ni.medicine_name ILIKE $1
        `, [medicineName]);

        for (const interest of interests.rows) {
            // 2. Calculate collective supply within 15km of this NGO
            const supplyQuery = await db.query(`
                SELECT SUM(m.quantity) as total_supply
                FROM medicines m
                JOIN hospitals h ON m.hospital_id = h.id
                WHERE m.medicine_name ILIKE $1 
                AND m.status = 'available'
                AND (6371 * acos(cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude)))) <= 15
            `, [medicineName, interest.n_lat, interest.n_lon]);

            const totalSupply = parseInt(supplyQuery.rows[0].total_supply || 0);

            // 3. If threshold met, notify the NGO
            if (totalSupply >= interest.threshold_quantity) {
                await db.query(
                    'INSERT INTO notifications (user_id, title, message) VALUES ($1, $2, $3)',
                    [
                        interest.user_id,
                        'Threshold Met!',
                        `Collective supply for ${medicineName} around you has reached ${totalSupply} units (your threshold: ${interest.threshold_quantity}). Great time for a pickup loop!`
                    ]
                );
            }
        }
    } catch (error) {
        console.error('Threshold Check Error:', error);
    }
};

module.exports = { addMedicine, getHospitalMedicines, getAvailableMedicines };
