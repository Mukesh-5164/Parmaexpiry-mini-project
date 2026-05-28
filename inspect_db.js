const db = require('./backend/config/db');

async function inspectSchema() {
    try {
        console.log('--- INSPECTING ngo_interests ---');

        // Check columns
        const columns = await db.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'ngo_interests'
        `);
        console.log('Columns:', columns.rows);

        // Check unique constraints
        const constraints = await db.query(`
            SELECT conname, pg_get_constraintdef(con.oid)
            FROM pg_constraint con
            INNER JOIN pg_class rel ON rel.oid = con.conrelid
            INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
            WHERE rel.relname = 'ngo_interests'
        `);
        console.log('Constraints:', constraints.rows);

        process.exit(0);
    } catch (error) {
        console.error('Inspection failed:', error);
        process.exit(1);
    }
}

inspectSchema();
