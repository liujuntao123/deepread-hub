import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Assembles the isomorphic mobile bundle (`apps/mobile/dist`) into `dist/m/`
 * so the deployed Web APP serves desktop users at `/` and automatically routes
 * mobile browsers to `/m/` running the exact same code bundled in the Android APK.
 */
async function main() {
  const root = process.cwd();
  const mobileDist = path.join(root, 'apps', 'mobile', 'dist');
  const webDist = path.join(root, 'dist');
  const targetDir = path.join(webDist, 'm');

  const mobileIndex = path.join(mobileDist, 'index.html');
  try {
    await fs.access(mobileIndex);
  } catch {
    throw new Error(
      `Missing mobile build output at ${mobileIndex}. Run "npm run mobile:build" before assembling dist/.`
    );
  }

  await fs.rm(targetDir, { recursive: true, force: true });
  await fs.cp(mobileDist, targetDir, { recursive: true });

  console.log(`✓ Assembled isomorphic mobile Web bundle into ${path.relative(root, targetDir)}/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
