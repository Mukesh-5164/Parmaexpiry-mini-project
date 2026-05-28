const db = require('./backend/config/db');
const fs = require('fs');

async function checkCols() {
    try {
        const res = await db.query(`
      SELECT column_name, is_nullable, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'distribution_camps'
    `);
        fs.writeFileSync('camp_cols.json', JSON.stringify(res.rows, null, 2));
        console.log('Columns written to camp_cols.json');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkCols();
