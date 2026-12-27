//index.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs/promises');

async function convertAllAvifInFolder(folder) {
  const files = await fs.readdir(folder);
  for (const file of files) {
    if (path.extname(file).toLowerCase() === '.avif') {
      const input = path.join(folder, file);
      const output = path.join(folder, file.replace(/\.avif$/i, '.png'));
      await sharp(input).png().toFile(output);
      console.log(`Converted ${file}`);
    }
  }
}

convertAllAvifInFolder(path.join(__dirname, 'static/images/goats'));