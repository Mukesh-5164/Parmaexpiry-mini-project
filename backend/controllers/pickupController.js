const db = require('../config/db');

// @desc    Get hospitals where thresholds are met for the NGO
// @route   GET /api/ngo/pickups
// @access  Private (NGO)
const getPickups = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id, latitude, longitude FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const { id: ngoId, latitude: n_lat, longitude: n_lon } = ngoQuery.rows[0];

        // 1. Get all interests for this NGO
        const interests = await db.query('SELECT * FROM ngo_interests WHERE ngo_id = $1', [ngoId]);

        const readyPickups = [];

        for (const interest of interests.rows) {
            const medName = interest.medicine_name;
            const threshold = interest.threshold_quantity;

            // 2. Check collective supply within 15km
            const supplyQuery = await db.query(`
                SELECT SUM(m.quantity) as total_supply
                FROM medicines m
                JOIN hospitals h ON m.hospital_id = h.id
                WHERE m.medicine_name ILIKE $1 
                AND m.status = 'available'
                AND (6371 * acos(cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude)))) <= 15
            `, [medName, n_lat, n_lon]);

            const totalSupply = parseInt(supplyQuery.rows[0].total_supply || 0);

            // 3. If threshold met, get the specific hospital list
            if (totalSupply >= threshold) {
                const hospitalsWithStock = await db.query(`
                    SELECT h.name as hospital_name, h.address, h.contact_number, m.id as medicine_id, m.medicine_name, m.quantity, m.expiry_date
                    FROM medicines m
                    JOIN hospitals h ON m.hospital_id = h.id
                    WHERE m.medicine_name ILIKE $1 
                    AND m.status = 'available'
                    AND (6371 * acos(cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude)))) <= 15
                    ORDER BY h.name
                `, [medName, n_lat, n_lon]);

                readyPickups.push({
                    medicine_name: medName,
                    threshold: threshold,
                    current_supply: totalSupply,
                    sources: hospitalsWithStock.rows
                });
            }
        }

        res.json(readyPickups);
    } catch (error) {
        console.error('getPickups error:', error);
        res.status(500).json({ message: 'Error fetching pickups: ' + error.message });
    }
};

// @desc    Mark medicine as collected by NGO
// @route   POST /api/medicines/:id/collect
// @access  Private (NGO)
const collectMedicine = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            "UPDATE medicines SET status = 'donated' WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Medicine not found' });
        }

        res.json({ message: 'Medicine marked as collected and donated successfully', medicine: result.rows[0] });
    } catch (error) {
        console.error('collectMedicine error:', error);
        res.status(500).json({ message: 'Error collecting medicine: ' + error.message });
    }
};

module.exports = { getPickups, collectMedicine };
