
import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.resolve(__dirname, '../assets/raw-images');

async function createTestImage() {
    await sharp({
        create: {
            width: 1920,
            height: 1080,
            channels: 4,
            background: { r: 255, g: 0, b: 0, alpha: 1 }
        }
    })
        .png()
        .toFile(path.join(OUTPUT_DIR, 'test-image.png'));

    console.log('Created test-image.png');
}

createTestImage();
