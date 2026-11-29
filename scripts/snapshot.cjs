const fs = require('fs');
const path = require('path');

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const sourceDir = path.join(__dirname, '..', 'src');
const targetDir = path.join(__dirname, '..', 'snapshots', `snapshot-${timestamp}`);

function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) {
    fs.mkdirSync(to, { recursive: true });
  }
  fs.readdirSync(from).forEach(element => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

console.log(`🚀 Creating snapshot: snapshot-${timestamp}...`);

try {
  copyFolderSync(sourceDir, targetDir);
  console.log(`✅ Snapshot saved successfully to /snapshots/snapshot-${timestamp}`);
} catch (err) {
  console.error(`❌ Snapshot failed: ${err.message}`);
}
