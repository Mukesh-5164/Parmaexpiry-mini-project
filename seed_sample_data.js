const db = require('./backend/config/db');
const bcrypt = require('bcryptjs');

async function seed() {
    try {
        console.log('--- SEEDING START ---');

        // 0. Ensure Tables Exist
        const tableDefs = [
            { name: 'users', sql: `CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL, role VARCHAR(50) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'hospitals', sql: `CREATE TABLE IF NOT EXISTS hospitals (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, name VARCHAR(255) NOT NULL, address TEXT NOT NULL, contact_number VARCHAR(20), latitude DECIMAL(10, 8), longitude DECIMAL(11, 8), csr_credits INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'ngos', sql: `CREATE TABLE IF NOT EXISTS ngos (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, name VARCHAR(255) NOT NULL, address TEXT NOT NULL, contact_number VARCHAR(20), latitude DECIMAL(10, 8), longitude DECIMAL(11, 8), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'medicines', sql: `CREATE TABLE IF NOT EXISTS medicines (id SERIAL PRIMARY KEY, hospital_id INTEGER REFERENCES hospitals(id) ON DELETE CASCADE, medicine_name VARCHAR(255) NOT NULL, batch_number VARCHAR(100), manufacture_date DATE, expiry_date DATE NOT NULL, quantity INTEGER NOT NULL, unit_type VARCHAR(50), tablets_per_strip INTEGER, status VARCHAR(50) DEFAULT 'available', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'requests', sql: `CREATE TABLE IF NOT EXISTS requests (id SERIAL PRIMARY KEY, ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE, medicine_name VARCHAR(255) NOT NULL, requested_quantity INTEGER NOT NULL, fulfilled_quantity INTEGER DEFAULT 0, status VARCHAR(50) DEFAULT 'pending', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'allocations', sql: `CREATE TABLE IF NOT EXISTS allocations (id SERIAL PRIMARY KEY, request_id INTEGER REFERENCES requests(id) ON DELETE CASCADE, medicine_id INTEGER REFERENCES medicines(id) ON DELETE CASCADE, allocated_quantity INTEGER NOT NULL, status VARCHAR(50) DEFAULT 'allocated', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` },
            { name: 'ngo_interests', sql: `CREATE TABLE IF NOT EXISTS ngo_interests (id SERIAL PRIMARY KEY, ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE, medicine_name VARCHAR(255) NOT NULL, threshold_quantity INTEGER NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(ngo_id, medicine_name))` },
            { name: 'notifications', sql: `CREATE TABLE IF NOT EXISTS notifications (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, title VARCHAR(255) NOT NULL, message TEXT NOT NULL, is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)` }
        ];

        for (const t of tableDefs) {
            console.log(`Checking table: ${t.name}`);
            await db.query(t.sql);
        }

        // 1. Clear existing data safely
        console.log('Clearing old data...');
        const tablesToClear = ['notifications', 'ngo_interests', 'allocations', 'requests', 'medicines', 'hospitals', 'ngos', 'users'];
        for (const table of tablesToClear) {
            try {
                await db.query(`DELETE FROM ${table} CASCADE`);
            } catch (err) {
                console.log(`Skipping clear for ${table} (might not exist)`);
            }
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // 2. Create Users
        console.log('Creating users...');
        const h1_user = await db.query(
            "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id",
            ['city.hospital@example.com', hashedPassword, 'hospital']
        );
        const h2_user = await db.query(
            "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id",
            ['metro.clinic@example.com', hashedPassword, 'hospital']
        );
        const ngo_user = await db.query(
            "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id",
            ['care.ngo@example.com', hashedPassword, 'ngo']
        );

        // 3. Create Profiles
        console.log('Creating profiles...');
        const h1 = await db.query(
            "INSERT INTO hospitals (user_id, name, address, contact_number, latitude, longitude) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
            [h1_user.rows[0].id, 'City General Hospital', '123 Health Ave, Hubballi', '9876543210', 15.3647, 75.1240]
        );
        const h2 = await db.query(
            "INSERT INTO hospitals (user_id, name, address, contact_number, latitude, longitude) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
            [h2_user.rows[0].id, 'Metro Medical Clinic', '456 Wellness St, Hubballi', '9123456780', 15.3680, 75.1300]
        );
        const ngo = await db.query(
            "INSERT INTO ngos (user_id, name, address, contact_number, latitude, longitude) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
            [ngo_user.rows[0].id, 'Care Hope NGO', '789 Community Rd, Hubballi', '8887776665', 15.3600, 75.1200]
        );

        // 4. Create Medicines (Supply)
        console.log('Adding medicines...');
        await db.query(
            "INSERT INTO medicines (hospital_id, medicine_name, quantity, expiry_date, unit_type, status) VALUES ($1, $2, $3, $4, $5, $6)",
            [h1.rows[0].id, 'Paracetamol 500mg', 600, '2025-08-30', 'strip', 'available']
        );
        await db.query(
            "INSERT INTO medicines (hospital_id, medicine_name, quantity, expiry_date, unit_type, status) VALUES ($1, $2, $3, $4, $5, $6)",
            [h2.rows[0].id, 'Paracetamol 500mg', 700, '2025-09-15', 'strip', 'available']
        );
        await db.query(
            "INSERT INTO medicines (hospital_id, medicine_name, quantity, expiry_date, unit_type, status) VALUES ($1, $2, $3, $4, $5, $6)",
            [h1.rows[0].id, 'Amoxicillin', 200, '2025-06-01', 'bottle', 'available']
        );

        // 5. Create NGO Interests (Monitor Targets)
        console.log('Setting NGO targets...');
        await db.query(
            "INSERT INTO ngo_interests (ngo_id, medicine_name, threshold_quantity) VALUES ($1, $2, $3)",
            [ngo.rows[0].id, 'Paracetamol 500mg', 1000]
        );

        // 6. Create Sample Notification (to show the feature)
        console.log('Adding sample notification...');
        await db.query(
            "INSERT INTO notifications (user_id, title, message) VALUES ($1, $2, $3)",
            [ngo_user.rows[0].id, 'Project Initialized', 'Welcome to MedCycle 2.0! Your medicine monitor targets are active. Thresholds met within 15km will appear in your Pickups Loop.']
        );

        console.log('SUCCESS: Sample data populated.');
        console.log('--- CREDENTIALS ---');
        console.log('NGO Login: care.ngo@example.com / password123');
        console.log('Hospital 1 Login: city.hospital@example.com / password123');

        process.exit(0);
    } catch (e) {
        console.error('SEED ERROR:', e);
        process.exit(1);
    }
}

seed();
