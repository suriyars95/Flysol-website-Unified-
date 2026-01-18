
import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const input = 'src/assets/logo.png';
const outputDir = 'public/assets/optimized';
const baseName = 'logo';

async function process() {
    const s = sharp(input);
    const meta = await s.metadata();
    console.log('Logo dimensions:', meta.width, meta.height);

    // resize to 320 if larger, else keep original
    const width = meta.width > 320 ? 320 : meta.width;

    await s.clone().resize(width).toFile(`${outputDir}/${baseName}-320.png`);
    await s.clone().resize(width).avif().toFile(`${outputDir}/${baseName}-320.avif`);
    await s.clone().resize(width).webp().toFile(`${outputDir}/${baseName}-320.webp`);

    console.log('Logo processed.');
}

process().catch(console.error);
