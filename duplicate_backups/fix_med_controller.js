const fs = require('fs');
const path = 'c:/Users/nandi/OneDrive/Desktop/Pharma_Expiry_Donation_System/backend/controllers/medicineController.js';
let content = fs.readFileSync(path, 'utf8');

const target = `    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }`;

const replacement = `    } catch (error) {
        console.error('getAvailableMedicines error:', error);
        res.status(500).json({ message: 'Error fetching medicines: ' + error.message });
    }`;

// Try to find the second occurrence (getAvailableMedicines is lower down)
const searchString = "res.status(500).json({ message: 'Server error' });";
let lastIdx = -1;
let count = 0;
let pos = content.indexOf(searchString);

while (pos !== -1) {
    count++;
    if (count === 2) { // The one in getAvailableMedicines
        // Find the catch block around it
        const start = content.lastIndexOf('} catch (error) {', pos);
        const end = content.indexOf('}', pos) + 1;

        if (start !== -1 && end !== -1) {
            const before = content.substring(0, start);
            const after = content.substring(end);
            content = before + replacement + after;
            fs.writeFileSync(path, content);
            console.log('Successfully updated medicineController.js');
            process.exit(0);
        }
    }
    pos = content.indexOf(searchString, pos + 1);
}

console.log('Could not find the target block in medicineController.js');
process.exit(1);
