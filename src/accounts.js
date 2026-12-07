// Finds the connected Social Planner account for a platform (threads, x, instagram, ...).

const ALIASES = {
  x: ['twitter', 'x'],
  twitter: ['twitter', 'x'],
  threads: ['threads'],
  instagram: ['instagram'],
  facebook: ['facebook'],
  linkedin: ['linkedin'],
  tiktok: ['tiktok'],
};

function platformOf(account) {
  return String(account.platform ?? account.type ?? '').toLowerCase();
}

export function describeAccount(account) {
  return `${platformOf(account).padEnd(10)} ${account.id ?? account._id}  ${account.name ?? ''}`;
}

export function pickAccount(accounts, platform, explicitId) {
  if (explicitId) {
    const found = accounts.find((a) => (a.id ?? a._id) === explicitId);
    if (!found) throw new Error(`No connected account with id ${explicitId}.`);
    return found;
  }
  const wanted = ALIASES[platform.toLowerCase()] ?? [platform.toLowerCase()];
  const matches = accounts.filter((a) => wanted.includes(platformOf(a)));
  if (matches.length === 0) {
    throw new Error(`No ${platform} account connected in Social Planner. Connect it in GHL first.`);
  }
  if (matches.length > 1) {
    const list = matches.map(describeAccount).join('\n  ');
    throw new Error(`More than one ${platform} account; pass --account <id>:\n  ${list}`);
  }
  return matches[0];
}
