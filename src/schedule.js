#!/usr/bin/env node
// Usage:
//   node src/schedule.js accounts
//   node src/schedule.js post <file> [--platform threads|x|...] [--at <ISO>|now] [--gap <minutes>] [--account <id>] [--dry-run]

import { loadConfig } from './config.js';
import { listAccounts, createPost } from './ghl.js';
import { pickAccount, describeAccount } from './accounts.js';
import { loadPostFile, startTime, scheduleTimes, checkLength } from './posts.js';

const DEFAULTS = { platform: 'threads', gap: 5, at: 'now' };

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--dry-run') flags.dryRun = true;
    else if (arg.startsWith('--')) flags[arg.slice(2)] = rest[++i];
    else positional.push(arg);
  }
  return { command, positional, flags };
}

function stripEmpty(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ''));
}

async function showAccounts(config) {
  const accounts = await listAccounts(config);
  if (!accounts.length) return console.log('No social accounts connected in Social Planner.');
  console.log(accounts.map(describeAccount).join('\n'));
}

async function post(config, file, cliFlags) {
  const { posts, options } = loadPostFile(file);
  const flags = { ...DEFAULTS, ...stripEmpty(options), ...stripEmpty(cliFlags) };
  checkLength(posts, flags.platform);
  const times = scheduleTimes(posts.length, startTime(flags.at), Number(flags.gap));

  if (flags.dryRun) {
    console.log(`DRY RUN: ${posts.length} post(s) to ${flags.platform}. Nothing sent.`);
    posts.forEach((text, i) => console.log(`\n[${times[i].toISOString()}]\n${text}`));
    return;
  }

  const account = pickAccount(await listAccounts(config), flags.platform, flags.account);
  for (let i = 0; i < posts.length; i++) {
    await createPost(config, { accountIds: [account.id ?? account._id], text: posts[i], scheduleDate: times[i].toISOString() });
    console.log(`Scheduled post ${i + 1}/${posts.length} to ${flags.platform} for ${times[i].toISOString()}`);
  }
}

async function main() {
  const { command, positional, flags } = parseArgs(process.argv.slice(2));
  if (command === 'post' && positional[0] && flags.dryRun) return post(null, positional[0], flags);
  const config = loadConfig();
  if (command === 'accounts') return showAccounts(config);
  if (command === 'post' && positional[0]) return post(config, positional[0], flags);
  console.log('Usage: node src/schedule.js accounts | post <file> [--platform threads] [--at ISO|now] [--gap 5] [--dry-run]');
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
