const db = require('./backend/config/db');
const medicineController = require('./backend/controllers/medicineController');
const ngoController = require('./backend/controllers/ngoController');
const requestController = require('./backend/controllers/requestController');
const notificationController = require('./backend/controllers/notificationController');

async function testAPIs() {
    // We need a valid NGO user ID. From data_check.txt, it's 'a242b803-0097-43d0-90e6-f98353a82bef'
    const userId = 'a242b803-0097-43d0-90e6-f98353a82bef';
    const mockReq = { user: { id: userId }, params: {}, body: {} };
    const mockRes = {
        json: (data) => console.log('✅ SUCCESS:', JSON.stringify(data).substring(0, 100)),
        status: (code) => ({ json: (data) => console.log(`❌ ERROR ${code}:`, data) })
    };

    console.log('--- TESTING NGO API ENDPOINTS ---');

    console.log('\n1. Testing getAvailableMedicines...');
    try { await medicineController.getAvailableMedicines(mockReq, mockRes); } catch (e) { console.log('💥 CRASH:', e.message); }

    console.log('\n2. Testing getNgoRequests...');
    try { await requestController.getNgoRequests(mockReq, mockRes); } catch (e) { console.log('💥 CRASH:', e.message); }

    console.log('\n3. Testing getInterests...');
    try { await ngoController.getInterests(mockReq, mockRes); } catch (e) { console.log('💥 CRASH:', e.message); }

    console.log('\n4. Testing getNotifications...');
    try { await notificationController.getNotifications(mockReq, mockRes); } catch (e) { console.log('💥 CRASH:', e.message); }

    process.exit(0);
}

testAPIs();
