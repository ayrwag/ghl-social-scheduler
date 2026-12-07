// Thin client for the GoHighLevel Social Planner API.

const BASE = 'https://services.leadconnectorhq.com';
const VERSION = '2021-07-28';

async function request(config, method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.token}`,
      Version: VERSION,
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`GHL ${method} ${path} failed (${res.status}): ${JSON.stringify(data)}`);
  }
  return data;
}

export async function listAccounts(config) {
  const data = await request(config, 'GET', `/social-media-posting/oauth/${config.locationId}/accounts`);
  return data?.results?.accounts ?? data?.accounts ?? [];
}

export async function createPost(config, { accountIds, text, scheduleDate }) {
  return request(config, 'POST', `/social-media-posting/${config.locationId}/posts`, {
    accountIds,
    summary: text,
    media: [],
    type: 'post',
    status: 'scheduled',
    scheduleDate,
    userId: config.userId,
  });
}
