// Calculate distance between two points in km using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
};

// Allocation Logic Algorithm
// 1. Expired medicines are already filtered out
// 2. Near-expiry medicines must be prioritized
// 3. Nearest NGO first based on Haversine distance
// 4. Split across NGOs if supply > demand
// 5. Partial fulfillment if demand > supply
const performAllocation = async (db, request) => {
    // request object: { id, ngo_id, medicine_name, requested_quantity }

    // Find the NGO coords
    const ngoQuery = await db.query('SELECT latitude, longitude FROM ngos WHERE id = $1', [request.ngo_id]);
    if (ngoQuery.rows.length === 0) return { error: 'NGO not found' };
    const ngo = ngoQuery.rows[0];

    // Find available medicines matching the name
    const medicinesQuery = await db.query(`
        SELECT m.id, m.quantity, m.expiry_date, m.hospital_id, h.latitude, h.longitude 
        FROM medicines m
        JOIN hospitals h ON m.hospital_id = h.id
        WHERE m.medicine_name ILIKE $1 AND m.status = 'available' AND m.quantity > 0
    `, [request.medicine_name]);

    let availableMeds = medicinesQuery.rows;

    if (availableMeds.length === 0) {
        return { message: 'No available medicines found', allocated: 0 };
    }

    // Filter out expired, and calculate distance
    const today = new Date();
    availableMeds = availableMeds.map(m => {
        const timeDiff = new Date(m.expiry_date).getTime() - today.getTime();
        const daysToExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
        const distance = calculateDistance(ngo.latitude, ngo.longitude, m.latitude, m.longitude);
        return { ...m, daysToExpiry, distance };
    }).filter(m => m.daysToExpiry >= 0); // Reject expired

    if (availableMeds.length === 0) {
        return { message: 'Only expired medicines found. Cannot allocate.', allocated: 0 };
    }

    // Sort to prioritize: 
    // 1. Near Expiry (<= 60 days) to be used quickly
    // 2. Shortest Distance
    availableMeds.sort((a, b) => {
        const aNear = a.daysToExpiry <= 60;
        const bNear = b.daysToExpiry <= 60;

        if (aNear && !bNear) return -1;
        if (!aNear && bNear) return 1;

        return a.distance - b.distance;
    });

    let remainingDemand = request.requested_quantity;
    let totalAllocated = 0;

    await db.query('BEGIN');

    try {
        for (const med of availableMeds) {
            if (remainingDemand <= 0) break;

            const quantityToTake = Math.min(med.quantity, remainingDemand);

            // Insert Allocation Record
            await db.query(
                'INSERT INTO allocations (request_id, medicine_id, allocated_quantity) VALUES ($1, $2, $3)',
                [request.id, med.id, quantityToTake]
            );

            // Update Medicine Quantity
            const newQuantity = med.quantity - quantityToTake;
            const newStatus = newQuantity === 0 ? 'allocated' : 'available';

            await db.query(
                'UPDATE medicines SET quantity = $1, status = $2 WHERE id = $3',
                [newQuantity, newStatus, med.id]
            );

            // CSR Credits for Hospital
            await db.query(
                'UPDATE hospitals SET csr_credits = csr_credits + $1 WHERE id = $2',
                [quantityToTake, med.hospital_id]
            );

            totalAllocated += quantityToTake;
            remainingDemand -= quantityToTake;
        }

        // Update Request Status
        let requestStatus = 'pending';
        if (totalAllocated === request.requested_quantity) requestStatus = 'fulfilled';
        else if (totalAllocated > 0) requestStatus = 'partial';

        await db.query(
            'UPDATE requests SET fulfilled_quantity = fulfilled_quantity + $1, status = $2 WHERE id = $3',
            [totalAllocated, requestStatus, request.id]
        );

        await db.query('COMMIT');

        return {
            allocated: totalAllocated,
            status: requestStatus,
            message: `Successfully allocated ${totalAllocated} units.`
        };
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Allocation Error:', error);
        throw error;
    }
};

module.exports = { calculateDistance, performAllocation };
