const fs = require('fs');
const path = require('path');

const root = process.cwd();
const backupDir = path.join(root, 'duplicate_backups');

if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
}

const filesToMove = [
    'AdminDashboard.jsx',
    'AnalysisResult.jsx',
    'App.jsx',
    'AuthService.js',
    'DonationForm.jsx',
    'DonationService.js',
    'HospitalDashboard.jsx',
    'Index.jsx',
    'NGODashboard.jsx',
    'NotFound.jsx',
    'Success.jsx',
    'Upload.jsx',
    'authController.js',
    'authMiddleware.js',
    'authRoutes.js',
    'medicineController.js',
    'medicineRoutes.js',
    'requestRoutes.js',
    'api.js',
    'config.js'
];

const dirsToMove = [
    'pages',
    'components',
    'services',
    'hooks',
    'ui',
    'layout'
];

console.log('--- CLEANUP START ---');

filesToMove.forEach(file => {
    const src = path.join(root, file);
    if (fs.existsSync(src)) {
        console.log(`Moving ${file} to backups`);
        try {
            fs.renameSync(src, path.join(backupDir, file));
        } catch (e) {
            console.error(`Failed to move ${file}: ${e.message}`);
        }
    }
});

dirsToMove.forEach(dir => {
    const src = path.join(root, dir);
    if (fs.existsSync(src) && dir !== 'node_modules' && dir !== 'src' && dir !== 'backend') {
        console.log(`Moving dir ${dir} to backups`);
        try {
            // Rename doesn't always work across devices or if busy, but here it should.
            // If it's the root 'pages' dir but we want to keep 'src/pages', this is correct.
            fs.renameSync(src, path.join(backupDir, dir));
        } catch (e) {
            console.error(`Failed to move dir ${dir}: ${e.message}`);
        }
    }
});

console.log('--- CLEANUP DONE ---');
