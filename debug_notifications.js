const db = require('./backend/config/db');
const notificationController = require('./backend/controllers/notificationController');

async function debugNotifications() {
    try {
        console.log('--- FINDING NGO USER ---');
        const userRes = await db.query(\"SELECT * FROM users WHERE role = 'ngo' LIMIT 1\");
        if (userRes.rows.length === 0) {
            console.log('No NGO users found in database.');
            process.exit(0);
        }
        const user = userRes.rows[0];
        console.log('Found User:', user.name, '(', user.id, ')');

        console.log('\n--- TESTING getNotifications CONTROLLER ---');
        const mockReq = { user: { id: user.id } };
        const mockRes = {
            json: (data) => console.log('SUCCESS:', JSON.stringify(data)),
            status: (code) => ({
                json: (data) => console.error('ERROR', code, ':', JSON.stringify(data))
            })
        };

        await notificationController.getNotifications(mockReq, mockRes);
        process.exit(0);
    } catch (e) {
        console.error('CRASH DURING DEBUG:', e.message);
        console.error(e.stack);
        process.exit(1);
    }
}

debugNotifications();
