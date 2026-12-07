// Loads a post file and works out when each post goes out.
// A post file looks like:
//   { "platform": "threads", "at": "now", "gap": 5, "posts": ["first post", "second post"] }
// platform, at and gap are optional; command-line flags override them.

import { readFileSync } from 'node:fs';

export function loadPostFile(file) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const posts = Array.isArray(data) ? data : data.posts;
  if (!Array.isArray(posts) || posts.length === 0 || posts.some((p) => typeof p !== 'string' || !p.trim())) {
    throw new Error(`${file} needs a non-empty "posts" list of strings.`);
  }
  const options = Array.isArray(data) ? {} : { platform: data.platform, at: data.at, gap: data.gap };
  return { posts, options };
}

// "now" (or nothing) means two minutes from now, so GHL accepts it as a future time.
export function startTime(at) {
  if (!at || at === 'now') return new Date(Date.now() + 2 * 60 * 1000);
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) throw new Error(`Can't read the time "${at}". Use ISO, e.g. 2026-12-07T15:00:00Z.`);
  if (date.getTime() < Date.now()) throw new Error(`${date.toISOString()} is in the past.`);
  return date;
}

export function scheduleTimes(count, start, gapMinutes) {
  return Array.from({ length: count }, (_, i) => new Date(start.getTime() + i * gapMinutes * 60 * 1000));
}

const LIMITS = { threads: 500, x: 280, twitter: 280 };

export function checkLength(posts, platform) {
  const limit = LIMITS[platform.toLowerCase()];
  if (!limit) return;
  posts.forEach((post, i) => {
    if (post.length > limit) throw new Error(`Post ${i + 1} is ${post.length} characters; ${platform} allows ${limit}.`);
  });
}
