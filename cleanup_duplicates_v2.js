const fs = require('fs');
const path = require('path');

const root = process.cwd();
const backupDir = path.join(root, 'duplicate_backups');

if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
}

// Get all files in root
const rootFiles = fs.readdirSync(root);

rootFiles.forEach(file => {
    const fullPath = path.join(root, file);
    const stats = fs.statSync(fullPath);

    // Skip core directories and files
    if (file === 'src' || file === 'backend' || file === 'node_modules' || file === '.git' || file === 'duplicate_backups' || file === '.env') return;
    if (file === 'package.json' || file === 'server.js' || file === 'vite.config.js' || file === 'index.html' || file === 'main.py') return;
    if (file.endsWith('.js') && (file.startsWith('inspect_') || file.startsWith('debug_') || file.startsWith('cleanup_') || file.startsWith('data_check'))) return;

    // Move any .jsx, .js, .css files in root to backup
    if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css')) {
        console.log(`Moving ${file} to backups`);
        try {
            fs.renameSync(fullPath, path.join(backupDir, file));
        } catch (e) {
            console.error(`Failed to move ${file}: ${e.message}`);
        }
    }

    // Move specific directories in root that are duplicated in src
    const sourceDirs = ['pages', 'components', 'services', 'hooks', 'ui', 'layout'];
    if (stats.isDirectory() && sourceDirs.includes(file)) {
        console.log(`Moving directory ${file} to backups`);
        try {
            // Need a unique name in backup if it already exists
            let targetName = file;
            if (fs.existsSync(path.join(backupDir, file))) {
                targetName = `${file}_root_${Date.now()}`;
            }
            fs.renameSync(fullPath, path.join(backupDir, targetName));
        } catch (e) {
            console.error(`Failed to move directory ${file}: ${e.message}`);
        }
    }
});

console.log('--- AGGRESSIVE CLEANUP DONE ---');
