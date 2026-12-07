// Reads GHL settings from the environment (a local .env, or GitHub Actions secrets).
// Nothing here is ever logged.

import { existsSync, readFileSync } from 'node:fs';

function loadDotEnv(path = '.env') {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !(match[1] in process.env)) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
}

export function loadConfig() {
  loadDotEnv();
  const required = ['GHL_TOKEN', 'GHL_LOCATION_ID', 'GHL_USER_ID'];
  const missing = required.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing settings: ${missing.join(', ')}. Add them to .env or as repo secrets.`);
  }
  return {
    token: process.env.GHL_TOKEN,
    locationId: process.env.GHL_LOCATION_ID,
    userId: process.env.GHL_USER_ID,
  };
}
