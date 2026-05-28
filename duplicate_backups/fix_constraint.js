const db = require('./backend/config/db');

async function fixUniqueConstraint() {
    try {
        console.log('Adding UNIQUE constraint to ngo_interests...');

        // Remove duplicates first if they exist
        await db.query(`
            DELETE FROM ngo_interests 
            WHERE id NOT IN (
                SELECT MIN(id) 
                FROM ngo_interests 
                GROUP BY ngo_id, medicine_name
            )
        `);

        // Add the constraint
        await db.query(`
            ALTER TABLE ngo_interests 
            ADD CONSTRAINT ngo_interests_ngo_id_medicine_name_key 
            UNIQUE (ngo_id, medicine_name)
        `);

        console.log('Constraint added successfully!');
        process.exit(0);
    } catch (error) {
        if (error.message.includes('already exists')) {
            console.log('Constraint already exists. Skipping.');
            process.exit(0);
        }
        console.error('Failed to add constraint:', error);
        process.exit(1);
    }
}

fixUniqueConstraint();
