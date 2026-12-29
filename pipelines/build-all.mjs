import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Unified production build entrypoint (used both locally and on Vercel CI):
 * 1. Ensures `apps/mobile/node_modules` is installed (Vercel only installs root dependencies).
 * 2. Builds the isomorphic mobile app (`apps/mobile/dist`).
 * 3. Builds the desktop Web app (`dist`).
 * 4. Assembles `dist/m/` (isomorphic mobile entry) and `dist/api/` (static JSON API).
 */
function run(cmd, args, cwd = process.cwd()) {
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const root = process.cwd();
const mobileDir = path.join(root, 'apps', 'mobile');
const taroBin = path.join(mobileDir, 'node_modules', '.bin', 'taro');

if (!fs.existsSync(taroBin)) {
  console.log('Installing apps/mobile dependencies for isomorphic mobile bundle...');
  run('npm', ['--prefix', 'apps/mobile', 'ci', '--no-audit', '--no-fund']);
}

run('npm', ['--prefix', 'apps/mobile', 'run', 'build']);
run('npx', ['vite', 'build']);
run('node', ['pipelines/assemble-dist.mjs']);
run('npx', ['tsx', 'pipelines/export-static-api.ts']);
