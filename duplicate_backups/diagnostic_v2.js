const db = require('./backend/config/db');
const fs = require('fs');

async function diagnose() {
    let output = '--- DATABASE DIAGNOSTIC START ---\n';
    try {
        const tables = ['users', 'hospitals', 'ngos', 'medicines', 'requests', 'ngo_interests', 'notifications', 'allocations'];

        for (const table of tables) {
            try {
                const res = await db.query(`SELECT count(*) FROM ${table}`);
                output += `✅ Table '${table}' exists. Count: ${res.rows[0].count}\n`;

                const cols = await db.query(`
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_name = '${table}'
                `);
                output += `   Columns: ${cols.rows.map(c => c.column_name).join(', ')}\n`;
            } catch (e) {
                output += `❌ Table '${table}' ERROR: ${e.message}\n`;
            }
        }

        output += '--- DIAGNOSTIC END ---';
        fs.writeFileSync('diagnostic.txt', output);
        console.log('Diagnostic results saved to diagnostic.txt');
        process.exit(0);
    } catch (error) {
        console.error('Diagnostic crashed:', error);
        fs.writeFileSync('diagnostic.txt', `DIAGNOSTIC CRASHED: ${error.message}`);
        process.exit(1);
    }
}

diagnose();
