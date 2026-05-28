const db = require('./backend/config/db');
const fs = require('fs');
const medicineController = require('./backend/controllers/medicineController');
const ngoController = require('./backend/controllers/ngoController');
const requestController = require('./backend/controllers/requestController');
const notificationController = require('./backend/controllers/notificationController');

async function testAPIs() {
    let output = '--- TESTING NGO API ENDPOINTS ---\n';
    const userId = 'a242b803-0097-43d0-90e6-f98353a82bef';
    const mockReq = { user: { id: userId }, params: {}, body: {} };

    const mockRes = {
        json: (data) => { output += `✅ SUCCESS: ${JSON.stringify(data).substring(0, 100)}\n`; },
        status: (code) => ({
            json: (data) => { output += `❌ ERROR ${code}: ${JSON.stringify(data)}\n`; }
        })
    };

    try {
        output += '\n1. Testing getAvailableMedicines...\n';
        await medicineController.getAvailableMedicines(mockReq, mockRes);

        output += '\n2. Testing getNgoRequests...\n';
        await requestController.getNgoRequests(mockReq, mockRes);

        output += '\n3. Testing getInterests...\n';
        await ngoController.getInterests(mockReq, mockRes);

        output += '\n4. Testing getNotifications...\n';
        await notificationController.getNotifications(mockReq, mockRes);
    } catch (e) {
        output += `💥 CRASH: ${e.message}\n${e.stack}\n`;
    }

    fs.writeFileSync('api_test_results.txt', output);
    process.exit(0);
}

testAPIs();
