const express = require('express');
const QRCode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QR Code Generator</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f0f2f5;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 480px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    }
    h1 {
      font-size: 1.6rem;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 8px;
    }
    p.sub {
      color: #6b7280;
      margin-bottom: 28px;
      font-size: 0.95rem;
    }
    .input-row {
      display: flex;
      gap: 10px;
    }
    input[type="url"] {
      flex: 1;
      padding: 12px 16px;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.2s;
    }
    input[type="url"]:focus { border-color: #6366f1; }
    button[type="submit"] {
      padding: 12px 20px;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
    }
    button[type="submit"]:hover { background: #4f46e5; }
    #result { margin-top: 32px; text-align: center; display: none; }
    #result img {
      width: 220px;
      height: 220px;
      border-radius: 12px;
      border: 1.5px solid #e5e7eb;
      padding: 8px;
    }
    #result .url-label {
      font-size: 0.85rem;
      color: #6b7280;
      margin: 12px 0 16px;
      word-break: break-all;
    }
    #download-btn {
      display: inline-block;
      padding: 10px 24px;
      background: #10b981;
      color: white;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.2s;
    }
    #download-btn:hover { background: #059669; }
    #error { color: #ef4444; margin-top: 16px; font-size: 0.9rem; display: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1>QR Code Generator</h1>
    <p class="sub">Enter a URL to generate a scannable QR code.</p>
    <form id="qr-form">
      <div class="input-row">
        <input type="url" id="url-input" name="url" placeholder="https://example.com" required />
        <button type="submit">Generate</button>
      </div>
    </form>
    <p id="error"></p>
    <div id="result">
      <img id="qr-img" src="" alt="QR Code" />
      <p class="url-label" id="url-label"></p>
      <a id="download-btn" href="#" download="qrcode.png">Download PNG</a>
    </div>
  </div>

  <script>
    document.getElementById('qr-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = document.getElementById('url-input').value.trim();
      const errorEl = document.getElementById('error');
      const resultEl = document.getElementById('result');
      errorEl.style.display = 'none';
      resultEl.style.display = 'none';

      try {
        const res = await fetch('/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate QR code');

        const img = document.getElementById('qr-img');
        img.src = data.dataUrl;
        document.getElementById('url-label').textContent = url;
        document.getElementById('download-btn').href = data.dataUrl;
        resultEl.style.display = 'block';
      } catch (err) {
        errorEl.textContent = err.message;
        errorEl.style.display = 'block';
      }
    });
  </script>
</body>
</html>`);
});

app.post('/generate', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Invalid URL — include http:// or https://' });
  }

  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' }
    });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`QR Code Generator running at http://localhost:${PORT}`);
  });
}

module.exports = app;
