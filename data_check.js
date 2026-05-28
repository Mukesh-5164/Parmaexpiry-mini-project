const db = require('./backend/config/db');
const fs = require('fs');

async function checkData() {
    let output = '--- DATA INTEGRITY CHECK ---\n';
    try {
        const users = await db.query('SELECT id, email, role FROM users');
        output += `USERS (${users.rows.length}):\n${JSON.stringify(users.rows, null, 2)}\n\n`;

        const ngos = await db.query('SELECT id, user_id, name FROM ngos');
        output += `NGOS (${ngos.rows.length}):\n${JSON.stringify(ngos.rows, null, 2)}\n\n`;

        const hospitals = await db.query('SELECT id, user_id, name FROM hospitals');
        output += `HOSPITALS (${hospitals.rows.length}):\n${JSON.stringify(hospitals.rows, null, 2)}\n\n`;

        const meds = await db.query('SELECT id, medicine_name, status, quantity, hospital_id FROM medicines');
        output += `MEDICINES (${meds.rows.length}):\n${JSON.stringify(meds.rows, null, 2)}\n\n`;

        fs.writeFileSync('data_check.txt', output);
        console.log('Data check results saved to data_check.txt');
        process.exit(0);
    } catch (error) {
        console.error('Data check crashed:', error);
        fs.writeFileSync('data_check.txt', `DATA CHECK CRASHED: ${error.message}`);
        process.exit(1);
    }
}

checkData();
