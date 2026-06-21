const sharp = require('sharp');
const fs = require('fs');

const W = 1200, H = 630;

const svgText = `<svg width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a0a0a;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1a1a1a;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="600" cy="315" r="280" fill="none" stroke="#D4AF37" stroke-width="1" opacity="0.08"/>
  <circle cx="600" cy="315" r="230" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.06"/>
</svg>`;

(async () => {
  const base = await sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 10, g: 10, b: 10, alpha: 1 }
    }
  }).composite([
    { input: Buffer.from(svgText), top: 0, left: 0 }
  ]).png().toBuffer();

  const logo = await sharp('public/logo.png').resize(320, 320).toBuffer();

  const result = await sharp(base).composite([
    { input: logo, top: 155, left: 440 }
  ]).png().toBuffer();

  fs.writeFileSync('public/og-image.png', result);
  const meta = await sharp(result).metadata();
  console.log('Created:', meta.width + 'x' + meta.height, '-', (result.length / 1024).toFixed(1) + 'KB');
})();
