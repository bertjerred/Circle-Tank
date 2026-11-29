import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_SVG = path.join(__dirname, 'v2-logo.svg');
const INPUT_SVG_NO_BG = path.join(__dirname, 'v2-logo-no-bg.svg');
const OUT_DIR = path.join(__dirname, 'ms-store-assets');

const ASSETS = [
    { name: 'BoxArt.png', width: 1080, height: 1080 },
    { name: 'AppTileIcon.png', width: 300, height: 300 },
    { name: 'Square150x150Logo.png', width: 150, height: 150 },
    { name: 'Square71x71Logo.png', width: 71, height: 71 }
];

async function generateAssets() {
    console.log(`🚀 Starting asset generation...`);

    if (!fs.existsSync(INPUT_SVG) || !fs.existsSync(INPUT_SVG_NO_BG)) {
        console.error(`❌ Error: Input SVG files not found.`);
        process.exit(1);
    }

    if (!fs.existsSync(OUT_DIR)) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
    }

    try {
        for (const asset of ASSETS) {
            const outputPath = path.join(OUT_DIR, asset.name);
            const outputPathNoBg = path.join(OUT_DIR, asset.name.replace('.png', '-no-bg.png'));
            
            console.log(`  - Generating ${asset.name} (${asset.width}x${asset.height})...`);
            
            await sharp(INPUT_SVG)
                .resize(asset.width, asset.height)
                .png()
                .toFile(outputPath);

            await sharp(INPUT_SVG_NO_BG)
                .resize(asset.width, asset.height)
                .png()
                .toFile(outputPathNoBg);
            
            console.log(`    ✅ Created: ${asset.name} (both versions)`);
        }
        console.log('\n✨ All assets generated successfully in ms-store-assets folder!');
    } catch (error) {
        console.error('\n❌ An error occurred during generation:');
        console.error(error);
        process.exit(1);
    }
}

generateAssets();
