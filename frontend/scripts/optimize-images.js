
import sharp from 'sharp';
import { glob } from 'glob';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RAW_DIR = path.resolve(__dirname, '../assets/raw-images');
const OPTIMIZED_DIR = path.resolve(__dirname, '../public/assets/optimized');
const SIZES = [320, 640, 1280];
const FORMATS = ['avif', 'webp'];

async function ensureDir(dir) {
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function optimizeImages() {
  await ensureDir(OPTIMIZED_DIR);

  const files = await glob('**/*.{jpg,jpeg,png,tiff,webp}', { cwd: RAW_DIR });
  
  if (files.length === 0) {
    console.log('No images found in assets/raw-images');
    return;
  }

  console.log(`Found ${files.length} images to process...`);

  for (const file of files) {
    const inputPath = path.join(RAW_DIR, file);
    const fileExt = path.extname(file);
    const fileName = path.basename(file, fileExt);
    const relativeDir = path.dirname(file);
    
    // Create subdirectories in optimized folder if they exist in raw folder
    const outputDir = path.join(OPTIMIZED_DIR, relativeDir);
    await ensureDir(outputDir);

    const image = sharp(inputPath);
    const metadata = await image.metadata();

    for (const width of SIZES) {
      if (metadata.width && metadata.width < width) continue; // Skip if original is smaller

      for (const format of FORMATS) {
        const outputFilename = `${fileName}-${width}.${format}`;
        const outputPath = path.join(outputDir, outputFilename);

        try {
          // Check if file exists and is newer than input
          try {
            const inputStat = await fs.stat(inputPath);
            const outputStat = await fs.stat(outputPath);
            if (outputStat.mtime > inputStat.mtime) {
                // console.log(`Skipping ${outputFilename} (already up to date)`);
                continue;
            }
          } catch (e) {
            // Output doesn't exist, proceed
          }

          console.log(`Generating ${outputFilename}...`);
          
          await image
            .clone()
            .resize(width)
            [format]({ quality: 80, effort: 4 }) // Effort 4 is a good balance for build speed
            .toFile(outputPath);
            
        } catch (err) {
          console.error(`Error processing ${file}:`, err);
        }
      }
    }
  }
  console.log('Image optimization complete!');
}

optimizeImages().catch(console.error);
