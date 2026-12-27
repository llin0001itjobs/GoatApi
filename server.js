const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = 3007; //'G' is the 7th alphabet
const GOATS_DIR = path.join(__dirname, 'static', 'images', 'goats');
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

// Load available goat images once at startup
function loadGoatImages() {
  try {
    const files = fs.readdirSync(GOATS_DIR);
    return files
      .filter(file => IMAGE_EXTS.has(path.extname(file).toLowerCase()))
      .map(file => `/static/images/goats/${file}`);
  } catch (err) {
    console.error('Could not read goats directory:', err.message);
    return [];
  }
}

const goatImages = loadGoatImages();

function getRandomGoat() {
  if (goatImages.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * goatImages.length);
  return goatImages[index];
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // Random goat API (JSON) — similar to dog.ceo / getcat.dev
  if (url.pathname === '/api/random' || url.pathname === '/random') {
    const imagePath = getRandomGoat();

    if (!imagePath) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: 'No goat images found' }));
      return;
    }

    const fullUrl = `http://${req.headers.host}${imagePath}`;
    const payload = {
      message: fullUrl,          // same field name as dog.ceo
      url: fullUrl,              // also provide 'url' for getcat.dev-style consumers
      status: 'success',
      updatedAt: new Date().toLocaleTimeString()
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload, null, 2));
    return;
  }

  // Serve static files (images + anything else under /static)
  if (url.pathname.startsWith('/static/')) {
    const filePath = path.join(__dirname, url.pathname);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.avif': 'image/avif',
        '.gif': 'image/gif'
      };

      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      res.end(data);
    });
    return;
  }

  // Simple HTML viewer (optional)
  if (url.pathname === '/' || url.pathname === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Goat Viewer</title>
  <style>
    body { font-family: system-ui, sans-serif; text-align: center; padding: 2rem; background: #f9fafb; }
    img { max-width: 500px; max-height: 500px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); margin-top: 1rem; }
  </style>
</head>
<body>
  <h1>Random Goat</h1>
  <button onclick="loadGoat()">New Goat</button>
  <div id="container"></div>
  <script>
    async function loadGoat() {
      const res = await fetch('/api/random');
      const data = await res.json();
      document.getElementById('container').innerHTML = 
        '<img src="' + data.message + '" alt="Goat" />' +
        '<p>' + data.message + '</p>';
    }
    loadGoat();
  </script>
</body>
</html>
    `);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Goat API running at http://localhost:${PORT}/`);
  console.log(`Random endpoint: http://localhost:${PORT}/api/random`);
  console.log(`Found ${goatImages.length} goat images in ./static/images/goats`);
});