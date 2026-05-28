const db = require('./backend/config/db');
const fs = require('fs');

async function checkSchema() {
    try {
        const res = await db.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications' ORDER BY column_name");
        let output = 'NOTIFICATIONS SCHEMA:\n';
        res.rows.forEach(row => {
            output += `${row.column_name}: ${row.data_type}\n`;
        });

        const dataRes = await db.query('SELECT * FROM notifications LIMIT 1');
        output += '\nNOTIFICATIONS SAMPLE DATA:\n';
        output += JSON.stringify(dataRes.rows, null, 2);

        fs.writeFileSync('notifications_schema.txt', output);
        console.log('Results saved to notifications_schema.txt');
        process.exit(0);
    } catch (e) {
        console.error('ERROR CHECKING SCHEMA:', e.message);
        process.exit(1);
    }
}

checkSchema();
