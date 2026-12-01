import { readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const versionPath = resolve('public/version.json');
const bump = process.argv[2] ?? 'patch';

if (!['major', 'minor', 'patch'].includes(bump)) {
  console.error('Usage: npm run release -- [major|minor|patch]');
  process.exit(1);
}

const original = await readFile(versionPath, 'utf8');
const metadata = JSON.parse(original);
const match = /^([0-9]+)\.([0-9]+)\.([0-9]+)$/.exec(metadata.version);

if (!match) {
  console.error(`Invalid semver in ${versionPath}: ${metadata.version}`);
  process.exit(1);
}

let [major, minor, patch] = match.slice(1).map(Number);
if (bump === 'major') { major += 1; minor = 0; patch = 0; }
if (bump === 'minor') { minor += 1; patch = 0; }
if (bump === 'patch') patch += 1;

const nextVersion = `${major}.${minor}.${patch}`;
metadata.version = nextVersion;
metadata.buildDate = new Date().toISOString();

await writeFile(versionPath, `${JSON.stringify(metadata, null, 2)}\n`);
console.info(`[release] version.json -> ${nextVersion}`);

const build = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { stdio: 'inherit' });
build.on('error', async (error) => {
  await writeFile(versionPath, original);
  console.error('[release] Build could not start; version.json restored.', error);
  process.exit(1);
});
build.on('exit', async (code, signal) => {
  if (code === 0) {
    console.info(`[release] Build complete: ${nextVersion}`);
    return;
  }
  await writeFile(versionPath, original);
  console.error(`[release] Build failed${signal ? ` (${signal})` : ''}; version.json restored.`);
  process.exit(code ?? 1);
});
