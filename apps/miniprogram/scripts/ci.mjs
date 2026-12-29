import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mpRoot = path.resolve(__dirname, '..');
const distDir = path.join(mpRoot, 'dist');
const localConfigPath = path.join(mpRoot, '.ci.local.json');
const pkgPath = path.join(mpRoot, 'package.json');

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function maskAppId(appid) {
  if (!appid) return '<未配置>';
  if (appid.length <= 8) return `${appid.slice(0, 2)}****`;
  return `${appid.slice(0, 4)}****${appid.slice(-4)}`;
}

function parseArgs(argv) {
  const [command = 'check', ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = rest[i + 1];
    if (!next || next.startsWith('--')) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i += 1;
    }
  }
  return { command, flags };
}

function getGitShortSha() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: mpRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function resolveConfig(flags) {
  const localCfg = readJsonSafe(localConfigPath) || {};
  const pkg = readJsonSafe(pkgPath) || {};

  const appid = String(flags.appid || process.env.MP_APPID || localCfg.appid || '').trim();
  const rawKeyPath = String(
    flags.key ||
      process.env.MP_PRIVATE_KEY_PATH ||
      localCfg.privateKeyPath ||
      (appid ? `private.${appid}.key` : '')
  ).trim();

  const privateKeyPath = rawKeyPath
    ? path.isAbsolute(rawKeyPath)
      ? rawKeyPath
      : path.resolve(mpRoot, rawKeyPath)
    : '';

  const version = String(
    flags.version || process.env.MP_VERSION || localCfg.version || pkg.version || '1.0.0'
  ).trim();

  const sha = getGitShortSha();
  const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const defaultDesc = sha ? `deepread-hub ${version} (${sha}) ${timestamp}` : `deepread-hub ${version} ${timestamp}`;
  const desc = String(flags.desc || process.env.MP_DESC || localCfg.desc || defaultDesc).trim();

  const robotNum = Number(flags.robot || process.env.MP_ROBOT || localCfg.robot || 1);
  const robot = Number.isInteger(robotNum) && robotNum >= 1 && robotNum <= 30 ? robotNum : 1;

  const qrFormat = flags.qr === 'terminal' ? 'terminal' : 'image';
  const qrOutputPath = path.join(mpRoot, '.ci-preview.jpg');

  return {
    appid,
    privateKeyPath,
    version,
    desc,
    robot,
    qrFormat,
    qrOutputPath,
    pagePath: typeof flags.page === 'string' ? flags.page : 'pages/library/index',
    searchQuery: typeof flags.query === 'string' ? flags.query : '',
    skipBuild: Boolean(flags['skip-build']),
  };
}

function validateConfig(cfg, requireCredentials) {
  const issues = [];
  const placeholderIds = new Set(['', 'touristappid', 'wx_your_real_appid_here']);

  if (requireCredentials) {
    if (placeholderIds.has(cfg.appid)) {
      issues.push('缺少正式小程序 AppID（请在 apps/miniprogram/.ci.local.json 或环境变量 MP_APPID 中配置）');
    }
    if (!cfg.privateKeyPath) {
      issues.push('缺少代码上传私钥路径（请配置 privateKeyPath 或 MP_PRIVATE_KEY_PATH）');
    } else if (!fs.existsSync(cfg.privateKeyPath)) {
      issues.push(`代码上传私钥文件不存在: ${cfg.privateKeyPath}`);
    }
  }

  return issues;
}

function ensureBuilt(skipBuild) {
  const appJsonPath = path.join(distDir, 'app.json');
  if (skipBuild && fs.existsSync(appJsonPath)) {
    return;
  }
  console.log('\n[mp:ci] 正在构建微信小程序产物 (taro build --type weapp)...');
  execFileSync('npm', ['run', 'build:weapp'], {
    cwd: mpRoot,
    stdio: 'inherit',
  });
  if (!fs.existsSync(appJsonPath)) {
    throw new Error(`构建完成但未找到 ${appJsonPath}`);
  }
}

function printSummary(cfg) {
  const distExists = fs.existsSync(path.join(distDir, 'app.json'));
  const keyExists = Boolean(cfg.privateKeyPath && fs.existsSync(cfg.privateKeyPath));
  console.log('\n=== deepread-hub 微信小程序 CI 配置检查 ===');
  console.log(`- 配置文件: ${fs.existsSync(localConfigPath) ? localConfigPath : '未创建（可复制 .ci.local.example.json）'}`);
  console.log(`- AppID:    ${maskAppId(cfg.appid)}`);
  console.log(`- 私钥文件: ${cfg.privateKeyPath ? `${cfg.privateKeyPath} (${keyExists ? '存在' : '缺失'})` : '<未配置>'}`);
  console.log(`- 构建目录: ${distDir} (${distExists ? '已构建' : '未构建'})`);
  console.log(`- 版本 / 机器人: v${cfg.version} / robot #${cfg.robot}`);
}

const COMPILE_SETTING = {
  es6: false,
  es7: false,
  minify: false,
  minifyJS: false,
  minifyWXML: true,
  minifyWXSS: false,
  autoPrefixWXSS: false,
};

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const cfg = resolveConfig(flags);

  if (!['check', 'preview', 'upload'].includes(command)) {
    console.error(`未知命令: ${command}\n可用命令: check | preview | upload`);
    process.exit(1);
  }

  if (command === 'check') {
    printSummary(cfg);
    const issues = validateConfig(cfg, true);
    if (issues.length > 0) {
      console.log('\n待补齐的前置项：');
      for (const item of issues) console.log(`  - ${item}`);
      console.log('\n提示：还需在「微信公众平台 → 开发管理 → 开发设置 → 小程序代码上传」中将当前出口 IP 加入 IP 白名单（或关闭白名单校验）。');
      process.exitCode = 1;
      return;
    }
    console.log('\n✅ miniprogram-ci 凭据与本地环境预检通过，可执行 npm run mp:preview 或 npm run mp:upload。');
    return;
  }

  const issues = validateConfig(cfg, true);
  if (issues.length > 0) {
    printSummary(cfg);
    console.error('\n❌ 无法执行，请先补齐以下配置：');
    for (const item of issues) console.error(`  - ${item}`);
    process.exit(1);
  }

  ensureBuilt(cfg.skipBuild);

  // Connect directly to servicewechat.com unless MP_USE_PROXY=1, avoiding proxy exit IP mismatch
  if (process.env.MP_USE_PROXY !== '1') {
    for (const envKey of [
      'HTTP_PROXY',
      'HTTPS_PROXY',
      'ALL_PROXY',
      'http_proxy',
      'https_proxy',
      'all_proxy',
    ]) {
      delete process.env[envKey];
    }
  }

  const ci = require('miniprogram-ci');
  const project = new ci.Project({
    appid: cfg.appid,
    type: 'miniProgram',
    projectPath: distDir,
    privateKeyPath: cfg.privateKeyPath,
    ignores: ['node_modules/**/*'],
  });

  if (command === 'preview') {
    console.log(`\n[mp:ci] 正在生成真机预览二维码（AppID: ${maskAppId(cfg.appid)}, 页面: ${cfg.pagePath}）...`);
    const previewOptions = {
      project,
      desc: cfg.desc,
      setting: COMPILE_SETTING,
      qrcodeFormat: cfg.qrFormat,
      pagePath: cfg.pagePath,
      searchQuery: cfg.searchQuery,
      robot: cfg.robot,
      onProgressUpdate: (task) => {
        if (task && task._msg) {
          console.log(`  · ${task._msg}`);
        }
      },
    };
    if (cfg.qrFormat === 'image') {
      previewOptions.qrcodeOutputDest = cfg.qrOutputPath;
    }

    const result = await ci.preview(previewOptions);
    console.log('\n✅ 真机预览生成成功！');
    if (cfg.qrFormat === 'image') {
      console.log(`二维码图片已保存到: ${cfg.qrOutputPath}`);
    }
    if (result && result.subPackageInfo) {
      for (const pkg of result.subPackageInfo) {
        console.log(`  - 包 ${pkg.name}: ${(pkg.size / 1024).toFixed(1)} KB`);
      }
    }
    return;
  }

  if (command === 'upload') {
    console.log(`\n[mp:ci] 正在上传体验版/审核版代码（AppID: ${maskAppId(cfg.appid)}, v${cfg.version}）...`);
    const result = await ci.upload({
      project,
      version: cfg.version,
      desc: cfg.desc,
      setting: COMPILE_SETTING,
      robot: cfg.robot,
      onProgressUpdate: (task) => {
        if (task && task._msg) {
          console.log(`  · ${task._msg}`);
        }
      },
    });
    console.log(`\n✅ 上传成功：v${cfg.version}（${cfg.desc}）`);
    if (result && result.subPackageInfo) {
      for (const pkg of result.subPackageInfo) {
        console.log(`  - 包 ${pkg.name}: ${(pkg.size / 1024).toFixed(1)} KB`);
      }
    }
    console.log('下一步：前往 https://mp.weixin.qq.com/ 「版本管理」中将该版本设为体验版或提交审核。');
  }
}

main().catch((err) => {
  console.error('\n❌ miniprogram-ci 执行失败：');
  console.error(err && err.message ? err.message : err);
  process.exit(1);
});
