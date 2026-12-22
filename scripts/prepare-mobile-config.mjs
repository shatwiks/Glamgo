import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

function parseEnvFile(filePath) {
  const out = {};
  if (!existsSync(filePath)) return out;
  const raw = readFileSync(filePath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const modeArg = process.argv.find(a => a.startsWith('--mode='))?.split('=')[1] || process.env.MOBILE_MODE || '';
const modeEnv = modeArg ? parseEnvFile(path.resolve(`.env.${modeArg}`)) : {};

const env = { ...modeEnv, ...process.env };
const appId = (env.CAP_APP_ID || 'in.glamgo.app.dev').trim() || 'in.glamgo.app.dev';
const appName = (env.CAP_APP_NAME || 'GlamGo').trim() || 'GlamGo';
const allowCleartext = String(env.CAP_ALLOW_CLEARTEXT || '').trim().toLowerCase() === 'true';

const serverConfig = {
  androidScheme: allowCleartext ? 'http' : 'https',
  iosScheme: 'capacitor',
};

if (allowCleartext) {
  serverConfig.cleartext = true;
}

const config = {
  appId,
  appName,
  webDir: 'dist',
  server: serverConfig,
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#F7F4EF',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#F7F4EF',
      overlaysWebView: false,
    },
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      hidden: false,
    },
    Keyboard: {
      resize: 'native',
      resizeOnFullScreen: true,
    },
  },
};

writeFileSync(path.resolve('capacitor.config.json'), JSON.stringify(config, null, 2) + '\n', 'utf8');
console.log(`[capacitor] Wrote capacitor.config.json (appId=${appId}, cleartext=${allowCleartext})`);
