const db = require('./backend/config/db');

async function checkSchema() {
    try {
        const res = await db.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications'");
        console.log('NOTIFICATIONS SCHEMA:');
        console.log(JSON.stringify(res.rows, null, 2));

        const dataRes = await db.query('SELECT * FROM notifications LIMIT 1');
        console.log('NOTIFICATIONS SAMPLE DATA:');
        console.log(JSON.stringify(dataRes.rows, null, 2));

        process.exit(0);
    } catch (e) {
        console.error('ERROR CHECKING SCHEMA:', e.message);
        process.exit(1);
    }
}

checkSchema();
