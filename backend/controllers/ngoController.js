const db = require('../config/db');

// ============================================================
// STAGE 3: NGO accepts pickup & schedules route
// ============================================================

// @desc   Get all active pickup opportunities (threshold met OR specifically allocated)
// @route  GET /api/ngo/pickups
const getPickups = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id, latitude, longitude FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const { id: ngoId, latitude: n_lat, longitude: n_lon } = ngoQuery.rows[0];

        // 1. Fetch Threshold-based Pickups (INTERESTS)
        const interests = await db.query('SELECT * FROM ngo_interests WHERE ngo_id = $1', [ngoId]);
        const readyPickups = [];

        for (const interest of interests.rows) {
            const medName = interest.medicine_name;
            const threshold = interest.threshold_quantity;

            const supplyQuery = await db.query(`
                SELECT SUM(m.quantity) as total_supply
                FROM medicines m
                JOIN hospitals h ON m.hospital_id = h.id
                WHERE m.medicine_name ILIKE $1 
                AND m.status = 'available'
                AND (6371 * acos(LEAST(1, GREATEST(-1, cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude)))))) <= 15
            `, [medName, n_lat, n_lon]);

            const totalSupply = parseInt(supplyQuery.rows[0].total_supply || 0);

            if (totalSupply >= threshold) {
                const hospitalsWithStock = await db.query(`
                    SELECT h.name as hospital_name, h.address, h.contact_number, h.latitude, h.longitude,
                           m.id as medicine_id, m.medicine_name, m.quantity, m.expiry_date, m.batch_number,
                           ROUND((6371 * acos(LEAST(1, GREATEST(-1, cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude))))))::numeric, 2) as distance_km
                    FROM medicines m
                    JOIN hospitals h ON m.hospital_id = h.id
                    WHERE m.medicine_name ILIKE $1 
                    AND m.status = 'available'
                    AND (6371 * acos(LEAST(1, GREATEST(-1, cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude)))))) <= 15
                    ORDER BY distance_km ASC
                `, [medName, n_lat, n_lon]);

                readyPickups.push({
                    medicine_name: medName,
                    threshold,
                    current_supply: totalSupply,
                    sources: hospitalsWithStock.rows
                });
            }
        }

        // 2. Fetch Specifically Allocated Pickups (DIRECT REQUESTS)
        // Note: For specifically allocated medicines, we REMOVE the distance filter 
        // because the NGO has already requested it and knows where it is.
        const allocatedQuery = await db.query(`
            SELECT h.name as hospital_name, h.address, h.contact_number, h.latitude, h.longitude,
                   m.id as medicine_id, m.medicine_name, a.allocated_quantity as quantity, m.expiry_date, m.batch_number,
                   ROUND((6371 * acos(LEAST(1, GREATEST(-1, cos(radians($2)) * cos(radians(h.latitude)) * cos(radians(h.longitude) - radians($3)) + sin(radians($2)) * sin(radians(h.latitude))))))::numeric, 2) as distance_km
            FROM allocations a
            JOIN medicines m ON a.medicine_id = m.id
            JOIN hospitals h ON m.hospital_id = h.id
            JOIN requests r ON a.request_id = r.id
            WHERE r.ngo_id = $1 AND a.status = 'allocated'
        `, [ngoId, n_lat, n_lon]);

        console.log(`NGO ${ngoId} getPickups: Interests: ${readyPickups.length}, Allocated: ${allocatedQuery.rows.length}`);

        if (allocatedQuery.rows.length > 0) {
            // Group by medicine name to fit frontend structure
            const grouped = allocatedQuery.rows.reduce((acc, row) => {
                if (!acc[row.medicine_name]) {
                    acc[row.medicine_name] = {
                        medicine_name: row.medicine_name,
                        threshold: "Direct Request",
                        current_supply: 0,
                        sources: []
                    };
                }
                acc[row.medicine_name].current_supply += row.quantity;
                acc[row.medicine_name].sources.push(row);
                return acc;
            }, {});

            Object.values(grouped).forEach(g => {
                // Only add if not already present from interests
                if (!readyPickups.find(p => p.medicine_name === g.medicine_name)) {
                    readyPickups.push(g);
                }
            });
        }

        res.json(readyPickups);
    } catch (error) {
        console.error('getPickups error:', error);
        res.status(500).json({ message: 'Error fetching pickups: ' + error.message });
    }
};

// @desc   Schedule a pickup route
// @route  POST /api/ngo/routes
const scheduleRoute = async (req, res) => {
    const { medicine_ids, scheduled_date, notes } = req.body;
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const route = await db.query(
            `INSERT INTO pickup_routes (ngo_id, medicine_ids, scheduled_date, notes, status) 
             VALUES ($1, $2, $3, $4, 'scheduled') RETURNING *`,
            [ngoId, JSON.stringify(medicine_ids), scheduled_date, notes || '']
        );

        // Create blockchain-style audit log entry
        await db.query(
            `INSERT INTO audit_log (event_type, entity_id, entity_type, actor_id, actor_role, details)
             VALUES ('ROUTE_SCHEDULED', $1, 'pickup_route', $2, 'ngo', $3)`,
            [route.rows[0].id, req.user.id, JSON.stringify({ medicine_ids, scheduled_date })]
        );

        res.status(201).json(route.rows[0]);
    } catch (error) {
        console.error('scheduleRoute error:', error);
        res.status(500).json({ message: 'Error scheduling route: ' + error.message });
    }
};

// @desc   Get all routes for this NGO
// @route  GET /api/ngo/routes
const getRoutes = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const routes = await db.query(
            'SELECT * FROM pickup_routes WHERE ngo_id = $1 ORDER BY created_at DESC', [ngoId]
        );
        res.json(routes.rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching routes: ' + error.message });
    }
};

// ============================================================
// STAGE 4: NGO collects medicines → warehouse inventory  
// ============================================================

// @desc   Collect medicine and add to warehouse
// @route  POST /api/medicines/:id/collect
const collectMedicine = async (req, res) => {
    const { id } = req.params;
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        // Get medicine details
        const medResult = await db.query('SELECT * FROM medicines m JOIN hospitals h ON m.hospital_id = h.id WHERE m.id = $1', [id]);
        if (medResult.rows.length === 0) return res.status(404).json({ message: 'Medicine not found' });
        const med = medResult.rows[0];

        // START TRANSACTION
        await db.query('BEGIN');

        // 1. Mark medicine as donated (so it doesn't show in any pickup anymore)
        await db.query("UPDATE medicines SET status = 'donated' WHERE id = $1", [id]);

        // 2. Update allocation status if it was an allocated medicine
        await db.query("UPDATE allocations SET status = 'picked_up' WHERE medicine_id = $1", [id]);

        // 3. Update warehouse stock
        // We set both initial_quantity and quantity_available to the full batch quantity
        await db.query(`
            INSERT INTO warehouse_inventory (ngo_id, medicine_name, batch_number, quantity, initial_quantity, quantity_available, expiry_date, source_hospital, status)
            VALUES ($1, $2, $3, $4, $4, $4, $5, $6, 'in_stock')
            ON CONFLICT (ngo_id, medicine_name, batch_number) 
            DO UPDATE SET 
                quantity = warehouse_inventory.quantity + $4,
                initial_quantity = warehouse_inventory.initial_quantity + $4,
                quantity_available = warehouse_inventory.quantity_available + $4,
                status = 'in_stock'
        `, [ngoId, med.medicine_name, med.batch_number || 'N/A', med.quantity, med.expiry_date, med.hospital_id]);

        // 4. Audit log
        await db.query(
            `INSERT INTO audit_log (event_type, entity_id, entity_type, actor_id, actor_role, details)
             VALUES ('MEDICINE_COLLECTED', $1, 'medicine', $2, 'ngo', $3)`,
            [id, req.user.id, JSON.stringify({ medicine: med.medicine_name, quantity: med.quantity, from_hospital: med.name })]
        );

        // 5. Award CSR credits to hospital
        await db.query(
            'UPDATE hospitals SET csr_credits = COALESCE(csr_credits, 0) + $1 WHERE id = $2',
            [Math.floor(med.quantity / 10) || 1, med.hospital_id]
        );

        await db.query('COMMIT');

        res.json({ message: 'Medicine collected and added to warehouse', medicine: med });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('collectMedicine error:', error);
        res.status(500).json({ message: 'Error collecting medicine: ' + error.message });
    }
};

// @desc   Get NGO warehouse inventory
// @route  GET /api/ngo/warehouse
const getWarehouse = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const inventory = await db.query(
            `SELECT wi.*, h.name as hospital_name 
             FROM warehouse_inventory wi 
             LEFT JOIN hospitals h ON wi.source_hospital = h.id
             WHERE wi.ngo_id = $1 ORDER BY wi.expiry_date ASC`,
            [ngoId]
        );
        res.json(inventory.rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching warehouse: ' + error.message });
    }
};

// ============================================================
// STAGE 5: NGO plans distribution camps
// ============================================================

// @desc   Create a distribution camp
// @route  POST /api/ngo/camps
const createCamp = async (req, res) => {
    const { camp_name, location, scheduled_date, target_beneficiaries, medicine_plan } = req.body;
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        // Use location if camp_name is missing
        const final_camp_name = camp_name || `Camp at ${location || 'Unknown'}`;

        const camp = await db.query(
            `INSERT INTO distribution_camps (ngo_id, camp_name, location, scheduled_date, target_beneficiaries, medicine_plan, status)
             VALUES ($1, $2, $3, $4, $5, $6, 'planned') RETURNING *`,
            [ngoId, final_camp_name, location, scheduled_date, target_beneficiaries || 0, JSON.stringify(medicine_plan || []),]
        );

        await db.query(
            `INSERT INTO audit_log (event_type, entity_id, entity_type, actor_id, actor_role, details)
             VALUES ('CAMP_CREATED', $1, 'distribution_camp', $2, 'ngo', $3)`,
            [camp.rows[0].id, req.user.id, JSON.stringify({ camp_name: final_camp_name, location, scheduled_date })]
        );

        res.status(201).json(camp.rows[0]);
    } catch (error) {
        console.error('createCamp error:', error);
        res.status(500).json({ message: 'Error creating camp: ' + error.message });
    }
};

// @desc   Get all distribution camps
// @route  GET /api/ngo/camps
const getCamps = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const camps = await db.query(
            `SELECT c.*, COUNT(b.id) as beneficiary_count
             FROM distribution_camps c
             LEFT JOIN beneficiary_records b ON b.camp_id = c.id
             WHERE c.ngo_id = $1
             GROUP BY c.id ORDER BY c.scheduled_date DESC`,
            [ngoId]
        );
        res.json(camps.rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching camps: ' + error.message });
    }
};

// ============================================================
// STAGE 6: Beneficiary handover + immutable audit record
// ============================================================

// @desc   Record medicine given to beneficiary
// @route  POST /api/ngo/beneficiaries
const recordHandover = async (req, res) => {
    // Frontend payload keys: name, age, contact, illness, assigned_camp_id, medicine_inventory_id, quantity_dispensed
    const { name, age, contact, illness, assigned_camp_id, medicine_inventory_id, quantity_dispensed, notes } = req.body;
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        // Record beneficiary handover
        const record = await db.query(
            `INSERT INTO beneficiary_records (ngo_id, camp_id, beneficiary_name, age, contact, illness, medicine_name, quantity_given, notes, handover_timestamp)
             SELECT $1, $2, $3, $4, $5, $6, wi.medicine_name, $7, $8, NOW()
             FROM warehouse_inventory wi WHERE wi.id = $9
             RETURNING *`,
            [ngoId, assigned_camp_id || null, name, age || null, contact || '', illness || '', quantity_dispensed, notes || '', medicine_inventory_id]
        );

        if (record.rows.length === 0) {
            throw new Error("Could not create beneficiary record (check medicine_inventory_id)");
        }

        // Deduct from warehouse available stock
        await db.query(
            `UPDATE warehouse_inventory 
             SET quantity_available = quantity_available - $1,
                 quantity = quantity - $1
             WHERE id = $2 AND quantity_available >= $1`,
            [quantity_dispensed, medicine_inventory_id]
        );

        // Immutable audit log
        const prevLog = await db.query('SELECT hash FROM audit_log ORDER BY created_at DESC LIMIT 1');
        const prevHash = prevLog.rows.length > 0 ? prevLog.rows[0].hash : '0000000000000000';
        const dataString = `${record.rows[0].id}${name}${quantity_dispensed}${new Date().toISOString()}${prevHash}`;
        const hash = Buffer.from(dataString).toString('base64').substring(0, 32);

        await db.query(
            `INSERT INTO audit_log (event_type, entity_id, entity_type, actor_id, actor_role, details, prev_hash, hash)
             VALUES ('MEDICINE_HANDED_OVER', $1, 'beneficiary_record', $2, 'ngo', $3, $4, $5)`,
            [record.rows[0].id, req.user.id, JSON.stringify({ beneficiary_name: name, quantity_given: quantity_dispensed, illness }), prevHash, hash]
        );

        res.status(201).json({
            ...record.rows[0],
            hash: hash
        });
    } catch (error) {
        console.error('recordHandover error:', error);
        res.status(500).json({ message: 'Error recording handover: ' + error.message });
    }
};

// @desc   Get beneficiary records
// @route  GET /api/ngo/beneficiaries
const getBeneficiaries = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const records = await db.query(
            `SELECT br.*, dc.camp_name, dc.location
             FROM beneficiary_records br
             LEFT JOIN distribution_camps dc ON br.camp_id = dc.id
             WHERE br.ngo_id = $1 ORDER BY br.handover_timestamp DESC`,
            [ngoId]
        );
        res.json(records.rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching beneficiaries: ' + error.message });
    }
};

// @desc   Get immutable audit log (blockchain simulation)
// @route  GET /api/ngo/audit-log
const getAuditLog = async (req, res) => {
    try {
        const logs = await db.query(
            `SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 100`
        );
        res.json(logs.rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching audit log: ' + error.message });
    }
};

// ============================================================
// STAGE 7: CSR / Tax reports
// ============================================================

// @desc   Generate CSR report for a hospital
// @route  GET /api/ngo/reports/csr/:hospitalId
const getCSRReport = async (req, res) => {
    const { hospitalId } = req.params;
    try {
        let hospitalResult = await db.query('SELECT * FROM hospitals WHERE id = $1', [hospitalId]);

        // If not found by ID, try lookup by user_id (common if frontend sends session user id)
        if (hospitalResult.rows.length === 0) {
            hospitalResult = await db.query('SELECT * FROM hospitals WHERE user_id = $1', [hospitalId]);
        }

        if (hospitalResult.rows.length === 0) return res.status(404).json({ message: 'Hospital not found' });

        const hospital = hospitalResult.rows[0];
        const actualHospitalId = hospital.id;

        const medicines = await db.query(
            `SELECT m.*, al.created_at as donated_at
             FROM medicines m
             LEFT JOIN audit_log al ON al.entity_id = m.id::text AND al.event_type = 'MEDICINE_COLLECTED'
             WHERE m.hospital_id = $1 AND m.status = 'donated'
             ORDER BY m.created_at DESC`,
            [actualHospitalId]
        );

        const totalDonated = medicines.rows.reduce((sum, m) => sum + parseInt(m.quantity || 0), 0);
        const totalValue = totalDonated * 50; // Estimated ₹50 per unit
        const csrCredits = hospital.csr_credits || 0;

        res.json({
            hospital: hospital,
            report: {
                total_medicines_donated: totalDonated,
                estimated_market_value: totalValue,
                csr_credits_earned: csrCredits,
                tax_benefit_section_80G: Math.floor(totalValue * 0.5),
                medicines_list: medicines.rows,
                generated_at: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error generating CSR report: ' + error.message });
    }
};

// @desc   Get NGO dashboard stats (all stages summary)
// @route  GET /api/ngo/stats
const getNGOStats = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;

        const [warehouseTotal, campsCount, beneficiariesCount, auditCount] = await Promise.all([
            db.query('SELECT COALESCE(SUM(quantity_available), 0) as total FROM warehouse_inventory WHERE ngo_id = $1 AND status = $2', [ngoId, 'in_stock']),
            db.query('SELECT COUNT(*) FROM distribution_camps WHERE ngo_id = $1', [ngoId]),
            db.query('SELECT COUNT(*) FROM beneficiary_records WHERE ngo_id = $1', [ngoId]),
            db.query('SELECT COUNT(*) FROM audit_log WHERE actor_id = $1', [req.user.id])
        ]);

        res.json({
            warehouse_stock: parseInt(warehouseTotal.rows[0].total),
            total_camps: parseInt(campsCount.rows[0].count),
            total_beneficiaries: parseInt(beneficiariesCount.rows[0].count),
            audit_entries: parseInt(auditCount.rows[0].count)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats: ' + error.message });
    }
};

// NGO interests
const addInterest = async (req, res) => {
    const { medicine_name, threshold_quantity } = req.body;
    if (!medicine_name || threshold_quantity === undefined) {
        return res.status(400).json({ message: 'Please provide medicine_name and threshold_quantity' });
    }
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO profile not found' });
        const ngoId = ngoQuery.rows[0].id;
        const qty = parseInt(threshold_quantity, 10);
        if (isNaN(qty)) return res.status(400).json({ message: 'Threshold quantity must be a number' });
        const result = await db.query(
            'INSERT INTO ngo_interests (ngo_id, medicine_name, threshold_quantity) VALUES ($1, $2, $3) ON CONFLICT (ngo_id, medicine_name) DO UPDATE SET threshold_quantity = $3 RETURNING *',
            [ngoId, medicine_name, qty]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding interest: ' + error.message });
    }
};

const getInterests = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;
        const result = await db.query('SELECT * FROM ngo_interests WHERE ngo_id = $1 ORDER BY created_at DESC', [ngoId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching interests: ' + error.message });
    }
};

const deleteInterest = async (req, res) => {
    try {
        const ngoQuery = await db.query('SELECT id FROM ngos WHERE user_id = $1', [req.user.id]);
        if (ngoQuery.rows.length === 0) return res.status(404).json({ message: 'NGO not found' });
        const ngoId = ngoQuery.rows[0].id;
        await db.query('DELETE FROM ngo_interests WHERE id = $1 AND ngo_id = $2', [req.params.id, ngoId]);
        res.json({ message: 'Interest removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error removing interest' });
    }
};

module.exports = {
    // Interests
    addInterest, getInterests, deleteInterest,
    // Stage 3: Pickup & Routing
    getPickups, scheduleRoute, getRoutes,
    // Stage 4: Warehouse
    collectMedicine, getWarehouse,
    // Stage 5: Distribution Camps
    createCamp, getCamps,
    // Stage 6: Beneficiary Handover
    recordHandover, getBeneficiaries, getAuditLog,
    // Stage 7: CSR Reports
    getCSRReport, getNGOStats
};
