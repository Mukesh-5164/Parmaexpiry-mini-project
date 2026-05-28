const db = require('../config/db');
const { performAllocation } = require('../utils/allocationEngine');

// @desc    Create a new medicine request (Trigger Allocation Engine)
// @route   POST /api/requests
// @access  Private (NGO)
const createRequest = async (req, res) => {
    const { medicine_name, requested_quantity } = req.body;

    if (!medicine_name || !requested_quantity) {
        return res.status(400).json({ message: 'Please provide medicine_name and requested_quantity' });
    }

    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) {
            return res.status(404).json({ message: 'NGO profile not found' });
        }
        const ngoId = ngoQuery.rows[0].id;

        // Insert new request
        const requestInsert = await db.query(
            'INSERT INTO requests (ngo_id, medicine_name, requested_quantity) VALUES ($1, $2, $3) RETURNING *',
            [ngoId, medicine_name, requested_quantity]
        );
        const newRequest = requestInsert.rows[0];

        // Trigger Allocation Engine Algorithm
        const allocationResult = await performAllocation(db, newRequest);

        // Fetch the updated request
        const updatedRequest = await db.query('SELECT * FROM requests WHERE id = $1', [newRequest.id]);

        res.status(201).json({
            request: updatedRequest.rows[0],
            allocation_details: allocationResult
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during request creation' });
    }
};

// @desc    Get all requests for specific NGO with allocation details
// @route   GET /api/requests/ngo
// @access  Private (NGO)
const getNgoRequests = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO profile not found' });

        const requests = await db.query('SELECT * FROM requests WHERE ngo_id = $1 ORDER BY created_at DESC', [ngoQuery.rows[0].id]);

        res.json(requests.rows);
    } catch (error) {
        console.error('getNgoRequests error:', error);
        res.status(500).json({ message: 'Error fetching requests: ' + error.message });
    }
};

// @desc    Get system-wide stats for Admin
// @route   GET /api/requests/stats
// @access  Private (Admin)
const getAdminStats = async (req, res) => {
    try {
        const totalTabletsQuery = await db.query(`
            SELECT COALESCE(SUM(quantity * COALESCE(tablets_per_strip, 1)), 0) as total_tablets_donated
            FROM medicines
            WHERE status != 'rejected' AND status != 'expired'
        `);

        // Assuming 1 strip/tablet allocated = 1 patient served (or similar logic)
        const patientsServedQuery = await db.query(`
            SELECT COALESCE(SUM(a.allocated_quantity * COALESCE(m.tablets_per_strip, 1)), 0) as total_patients_served
            FROM allocations a
            JOIN medicines m ON a.medicine_id = m.id
            WHERE a.status = 'delivered' OR a.status = 'picked_up' OR a.status = 'allocated'
        `);

        res.json({
            total_tablets_donated: totalTabletsQuery.rows[0].total_tablets_donated,
            total_patients_served: patientsServedQuery.rows[0].total_patients_served
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createRequest, getNgoRequests, getAdminStats };
