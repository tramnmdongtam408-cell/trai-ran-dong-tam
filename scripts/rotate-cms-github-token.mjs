// Read a token from stdin so it never appears in command arguments or Git history.
import { randomBytes } from 'node:crypto';
import { chmodSync, chownSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { repository } from '../lib/paths.mjs';

const token = readFileSync(0, 'utf8').trim();
if (!token) throw new Error('No GitHub token was received on stdin.');

const headers = {
  Accept: 'application/vnd.github+json',
  Authorization: `Bearer ${token}`,
  'User-Agent': 'TraiRanDongTam-CMS-rotation',
};
async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) throw new Error(`GitHub rejected the token (${response.status}).`);
  return response.json();
}

const user = await github('/user');
const repo = await github(`/repos/${repository.owner}/${repository.name}`);
if (user.login !== repository.owner || repo.owner?.login !== repository.owner || !repo.permissions?.push) {
  throw new Error(`The token must belong to ${repository.owner} and have repository write access.`);
}

const file = '.env.admin.local';
const current = readFileSync(file, 'utf8');
const matches = current.match(/^CMS_GITHUB_TOKEN=.*$/gm) || [];
if (matches.length !== 1) throw new Error('Expected exactly one CMS_GITHUB_TOKEN entry.');
const updated = current.replace(/^CMS_GITHUB_TOKEN=.*$/m, `CMS_GITHUB_TOKEN=${JSON.stringify(token)}`);
const stat = statSync(file);

if (process.platform === 'win32') {
  writeFileSync(file, updated);
} else {
  const temp = `${file}.${randomBytes(6).toString('hex')}.tmp`;
  try {
    writeFileSync(temp, updated, { mode: stat.mode & 0o777 });
    chownSync(temp, stat.uid, stat.gid);
    chmodSync(temp, stat.mode & 0o777);
    renameSync(temp, file);
  } finally {
    try { unlinkSync(temp); } catch { /* The rename already removed it. */ }
  }
}

console.log(`CMS GitHub token now belongs to ${user.login}.`);
