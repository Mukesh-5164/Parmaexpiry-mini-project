// Migration: Add MedCycle full pipeline tables
// Run with: node migrate_pipeline.js

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('supabase')
        ? { rejectUnauthorized: false }
        : false
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log('🔄 Running MedCycle pipeline migration...\n');

        await client.query(`
            -- Stage 3: Pickup Routes (NGO schedules collection)
            CREATE TABLE IF NOT EXISTS pickup_routes (
                id SERIAL PRIMARY KEY,
                ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE,
                medicine_ids JSONB DEFAULT '[]',
                scheduled_date DATE,
                notes TEXT,
                status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );

            -- Stage 4: Warehouse Inventory (NGO central storage)
            CREATE TABLE IF NOT EXISTS warehouse_inventory (
                id SERIAL PRIMARY KEY,
                ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE,
                medicine_name VARCHAR(255) NOT NULL,
                batch_number VARCHAR(100) DEFAULT 'N/A',
                quantity INTEGER NOT NULL DEFAULT 0,
                expiry_date DATE,
                source_hospital INTEGER REFERENCES hospitals(id),
                status VARCHAR(20) DEFAULT 'in_stock' CHECK (status IN ('in_stock', 'distributed', 'expired', 'quarantined')),
                received_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(ngo_id, medicine_name, batch_number)
            );

            -- Stage 5: Distribution Camps
            CREATE TABLE IF NOT EXISTS distribution_camps (
                id SERIAL PRIMARY KEY,
                ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE,
                camp_name VARCHAR(255) NOT NULL,
                location TEXT NOT NULL,
                scheduled_date DATE,
                target_beneficiaries INTEGER DEFAULT 0,
                actual_beneficiaries INTEGER DEFAULT 0,
                medicine_plan JSONB DEFAULT '[]',
                status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW()
            );

            -- Stage 6: Beneficiary Handover Records
            CREATE TABLE IF NOT EXISTS beneficiary_records (
                id SERIAL PRIMARY KEY,
                ngo_id INTEGER REFERENCES ngos(id) ON DELETE CASCADE,
                camp_id INTEGER REFERENCES distribution_camps(id),
                beneficiary_name VARCHAR(255) NOT NULL,
                age INTEGER,
                medicine_name VARCHAR(255) NOT NULL,
                quantity_given INTEGER NOT NULL,
                notes TEXT,
                handover_timestamp TIMESTAMP DEFAULT NOW()
            );

            -- Stage 6+7: Immutable Audit Log (Blockchain simulation)
            CREATE TABLE IF NOT EXISTS audit_log (
                id SERIAL PRIMARY KEY,
                event_type VARCHAR(100) NOT NULL,
                entity_id TEXT,
                entity_type VARCHAR(100),
                actor_id INTEGER,
                actor_role VARCHAR(50),
                details JSONB,
                prev_hash TEXT DEFAULT '0000000000000000',
                hash TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            );

            -- Index for performance
            CREATE INDEX IF NOT EXISTS idx_warehouse_ngo ON warehouse_inventory(ngo_id);
            CREATE INDEX IF NOT EXISTS idx_camps_ngo ON distribution_camps(ngo_id);
            CREATE INDEX IF NOT EXISTS idx_beneficiaries_ngo ON beneficiary_records(ngo_id);
            CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_log(actor_id);
            CREATE INDEX IF NOT EXISTS idx_audit_event ON audit_log(event_type);
        `);

        console.log('✅ Tables created: pickup_routes, warehouse_inventory, distribution_camps, beneficiary_records, audit_log');

        // Add sample data
        await client.query(`
            DO $$
            DECLARE
                v_ngo_id INTEGER;
                v_hospital_id INTEGER;
                v_camp_id INTEGER;
            BEGIN
                SELECT id INTO v_ngo_id FROM ngos LIMIT 1;
                SELECT id INTO v_hospital_id FROM hospitals LIMIT 1;

                IF v_ngo_id IS NOT NULL THEN
                    -- Sample warehouse stock
                    INSERT INTO warehouse_inventory (ngo_id, medicine_name, batch_number, quantity, expiry_date, source_hospital, status)
                    VALUES 
                        (v_ngo_id, 'Paracetamol 500mg', 'BATCH-P001', 150, CURRENT_DATE + INTERVAL '8 months', v_hospital_id, 'in_stock'),
                        (v_ngo_id, 'Amoxicillin 250mg', 'BATCH-A001', 80, CURRENT_DATE + INTERVAL '5 months', v_hospital_id, 'in_stock'),
                        (v_ngo_id, 'Metformin 500mg', 'BATCH-M001', 200, CURRENT_DATE + INTERVAL '10 months', v_hospital_id, 'in_stock')
                    ON CONFLICT (ngo_id, medicine_name, batch_number) DO NOTHING;

                    -- Sample distribution camp
                    INSERT INTO distribution_camps (ngo_id, camp_name, location, scheduled_date, target_beneficiaries, status)
                    VALUES (v_ngo_id, 'Summer Health Camp', 'Community Center, Sector 12', CURRENT_DATE + INTERVAL '7 days', 100, 'planned')
                    ON CONFLICT DO NOTHING
                    RETURNING id INTO v_camp_id;

                    -- Sample pickup route
                    INSERT INTO pickup_routes (ngo_id, medicine_ids, scheduled_date, notes, status)
                    VALUES (v_ngo_id, '[]', CURRENT_DATE + INTERVAL '2 days', 'Regular weekly pickup from City Hospital', 'scheduled')
                    ON CONFLICT DO NOTHING;

                    -- Sample audit log
                    INSERT INTO audit_log (event_type, entity_id, entity_type, actor_role, details, hash)
                    VALUES 
                        ('SYSTEM_INIT', '1', 'system', 'system', '{"message": "MedCycle audit chain initialized"}', 'genesis_block_0001'),
                        ('ROUTE_SCHEDULED', '1', 'pickup_route', 'ngo', '{"medicine_ids":[], "scheduled_date": "2026-03-08"}', 'abc123def456ghi7')
                    ON CONFLICT DO NOTHING;

                    RAISE NOTICE 'Sample pipeline data inserted successfully.';
                ELSE
                    RAISE NOTICE 'No NGO found — skipping sample data. Run seed_sample_data.js first.';
                END IF;
            END $$;
        `);

        console.log('✅ Sample pipeline data inserted');
        console.log('\n🎉 Migration complete! All MedCycle pipeline tables ready.\n');
        console.log('New API endpoints available:');
        console.log('  GET  /api/ngo/pickups          - Threshold-triggered pickup queue');
        console.log('  POST /api/ngo/routes           - Schedule pickup route');
        console.log('  GET  /api/ngo/warehouse        - Warehouse inventory');
        console.log('  POST /api/ngo/camps            - Create distribution camp');
        console.log('  GET  /api/ngo/camps            - View all camps');
        console.log('  POST /api/ngo/beneficiaries    - Record handover');
        console.log('  GET  /api/ngo/beneficiaries    - View all handovers');
        console.log('  GET  /api/ngo/audit-log        - Immutable audit chain');
        console.log('  GET  /api/ngo/reports/csr/:id  - Hospital CSR report');
        console.log('  GET  /api/ngo/stats            - NGO dashboard stats');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
