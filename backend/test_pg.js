const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres' });
async function test() {
    try {
        await pool.query(`CREATE TABLE test_camps (id SERIAL PRIMARY KEY, name TEXT);`);
        await pool.query(`INSERT INTO test_camps (name) VALUES ('Camp 1') ON CONFLICT DO NOTHING RETURNING id;`);
        console.log('Test success');
    } catch (err) {
        console.error('TEST ERROR:', err.message);
    } finally {
        await pool.query('DROP TABLE IF EXISTS test_camps;');
        await pool.end();
    }
}
test();
