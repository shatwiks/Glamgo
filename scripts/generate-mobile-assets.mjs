import { mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('resources');
mkdirSync(outDir, { recursive: true });

// Full square icon (1024x1024) for iOS & fallback legacy Android icons
const iconSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#25221F" />
      <stop offset="100%" stop-color="#171513" />
    </linearGradient>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAF7F2" />
      <stop offset="100%" stop-color="#E5D5BE" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E0AE8D" />
      <stop offset="100%" stop-color="#B06B52" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)" />
  <rect x="76" y="76" width="872" height="872" rx="180" fill="none" stroke="#C8A878" stroke-opacity="0.38" stroke-width="18" />
  <text x="476" y="688" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="590" font-weight="400" fill="url(#ink)">G</text>
  <path d="M750 184 L772 250 L838 272 L772 294 L750 360 L728 294 L662 272 L728 250 Z" fill="url(#gold)" />
</svg>`);

// Adaptive icon foreground (centered within inner 66% safe zone on transparent canvas)
const fgSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAF7F2" />
      <stop offset="100%" stop-color="#E5D5BE" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E0AE8D" />
      <stop offset="100%" stop-color="#B06B52" />
    </linearGradient>
  </defs>
  <text x="488" y="645" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="470" font-weight="400" fill="url(#ink)">G</text>
  <path d="M694 260 L712 314 L766 332 L712 350 L694 404 L676 350 L622 332 L676 314 Z" fill="url(#gold)" />
</svg>`);

const bgSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#25221F" />
      <stop offset="100%" stop-color="#171513" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)" />
</svg>`);

function buildSplashSvg(bgColor, wordColor) {
  return Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" width="2732" height="2732">
  <defs>
    <linearGradient id="badgeBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#25221F" />
      <stop offset="100%" stop-color="#171513" />
    </linearGradient>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAF7F2" />
      <stop offset="100%" stop-color="#E5D5BE" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E0AE8D" />
      <stop offset="100%" stop-color="#B06B52" />
    </linearGradient>
  </defs>
  <rect width="2732" height="2732" fill="${bgColor}" />
  <g transform="translate(1126, 986)">
    <rect width="480" height="480" rx="112" fill="url(#badgeBg)" />
    <rect x="20" y="20" width="440" height="440" rx="94" fill="none" stroke="#C8A878" stroke-opacity="0.45" stroke-width="8" />
    <text x="220" y="340" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="295" font-weight="400" fill="url(#ink)">G</text>
    <path d="M368 72 L379 106 L413 117 L379 128 L368 162 L357 128 L323 117 L357 106 Z" fill="url(#gold)" />
  </g>
  <text x="1366" y="1604" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="136" letter-spacing="16" font-weight="500" fill="${wordColor}">GLAMGO</text>
  <text x="1366" y="1690" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" letter-spacing="6" fill="#7D7267">YOUR BEAUTY. YOUR WAY.</text>
</svg>`);
}

await sharp(iconSvg).png().toFile(path.join(outDir, 'icon-only.png'));
await sharp(fgSvg).png().toFile(path.join(outDir, 'icon-foreground.png'));
await sharp(bgSvg).png().toFile(path.join(outDir, 'icon-background.png'));
await sharp(buildSplashSvg('#F7F4EF', '#1E1C1A')).png().toFile(path.join(outDir, 'splash.png'));
await sharp(buildSplashSvg('#171513', '#FAF7F2')).png().toFile(path.join(outDir, 'splash-dark.png'));
console.log('[assets] Generated icon & splash source PNGs in resources/');
