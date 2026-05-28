const db = require('./backend/config/db');

async function checkData() {
    try {
        const users = await db.query("SELECT id, email, role FROM users WHERE role = 'ngo' LIMIT 5");
        console.log('NGO USERS:', JSON.stringify(users.rows, null, 2));

        const interests = await db.query("SELECT * FROM ngo_interests LIMIT 5");
        console.log('NGO INTERESTS:', JSON.stringify(interests.rows, null, 2));

        process.exit(0);
    } catch (e) {
        console.error('ERROR CHECKING DATA:', e.message);
        process.exit(1);
    }
}

checkData();
