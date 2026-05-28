const db = require('./backend/config/db');

async function diagnose() {
    try {
        console.log('--- DATABASE DIAGNOSTIC START ---');

        const tables = ['users', 'hospitals', 'ngos', 'medicines', 'requests', 'ngo_interests', 'notifications', 'allocations'];

        for (const table of tables) {
            try {
                const res = await db.query(`SELECT count(*) FROM ${table}`);
                console.log(`✅ Table '${table}' exists. Count: ${res.rows[0].count}`);

                const cols = await db.query(`
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_name = '${table}'
                `);
                console.log(`   Columns: ${cols.rows.map(c => c.column_name).join(', ')}`);
            } catch (e) {
                console.error(`❌ Table '${table}' ERROR: ${e.message}`);
            }
        }

        console.log('--- DIAGNOSTIC END ---');
        process.exit(0);
    } catch (error) {
        console.error('Diagnostic crashed:', error);
        process.exit(1);
    }
}

diagnose();
