//convert.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const goatsDir = path.join(__dirname, 'static/images/goats2');

// Convert a single AVIF → PNG
async function convertAvifToPng(inputPath, outputPath) {
  await sharp(inputPath)
    .png({ compressionLevel: 9 }) // optional quality settings
    .toFile(outputPath);
  console.log(`Converted: ${inputPath} → ${outputPath}`);
}

// Example usage
(async () => {
  const avifFile = path.join(goatsDir, 'example.avif');
  const pngFile = path.join(goatsDir, 'example.png');
  await convertAvifToPng(avifFile, pngFile);
})();