import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { countDatasetChars } from '../content/reading/filters.ts';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import type { BookEntry } from '../content/reading/types.ts';

const execFileAsync = promisify(execFile);

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursive(dir: string): Promise<string[]> {
  if (!(await pathExists(dir))) return [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFilesRecursive(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

function auditReadingColumn(book: BookEntry): { summary: string; warnings: string[] } {
  const warnings: string[] = [];
  const { decisionCard, articles } = book.dataset;

  if (decisionCard.overallScore < 0 || decisionCard.overallScore > 5) {
    warnings.push(`${book.slug}: decisionCard.overallScore 超出 0..5 区间`);
  }
  if (decisionCard.dimensions.length < 4) {
    warnings.push(`${book.slug}: 客观评分维度少于 4 项`);
  }
  const missingShortLabels = articles.filter((a) => !a.shortLabel?.trim()).length;
  if (missingShortLabels > 0) {
    warnings.push(`${book.slug}: 存在 ${missingShortLabels} 篇专栏缺失 shortLabel`);
  }

  const totalChars = countDatasetChars(book.dataset);
  const wanLabel = `${(totalChars / 10000).toFixed(1)}w字`;
  const summary = `${articles.length}篇/${wanLabel}/${decisionCard.overallScore.toFixed(1)}分`;
  return { summary, warnings };
}

async function countEssayMarkdowns(root: string, bookSlug: string): Promise<number> {
  const essayDir = path.join(root, 'artifacts', bookSlug, 'essay');
  if (!(await pathExists(essayDir))) return 0;
  const entries = await fs.readdir(essayDir);
  return entries.filter((name) => name.endsWith('.md')).length;
}

async function main() {
  const root = process.cwd();
  const warnings: string[] = [];
  const errors: string[] = [];

  console.log('\n=== deepread-hub（深度解读）专栏与工程边界审计 ===\n');
  console.log(
    `${'书目 Slug'.padEnd(28)} | ${'原书底本'.padEnd(8)} | ${'连载源稿'.padEnd(8)} | 深度解读专栏`
  );
  console.log('-'.repeat(72));

  for (const book of BOOKS_CATALOG) {
    const srcOk = await pathExists(path.join(root, 'artifacts', 'sources', `${book.slug}.md`));
    const essayCount = await countEssayMarkdowns(root, book.slug);
    const readingAudit = auditReadingColumn(book);

    warnings.push(...readingAudit.warnings);

    console.log(
      `${book.slug.padEnd(28)} | ${(srcOk ? '✓' : '✗').padEnd(8)} | ${`${essayCount} 篇`.padEnd(8)} | ${readingAudit.summary}`
    );
  }

  // 1. Verify public Web + isomorphic mobile /m/ + static JSON /api/ bundle cleanliness
  console.log('\n--- 1. Web 静态站（含 /m/ 移动端与 /api/ 静态接口）构建纯净度检查 ---');
  const distFiles = await listFilesRecursive(path.join(root, 'dist'));
  if (distFiles.length > 0) {
    let totalDistBytes = 0;
    for (const f of distFiles) {
      totalDistBytes += (await fs.stat(f)).size;
      if (/\.(mp3|wav|mp4|mov)$/.test(f) || f.includes(`${path.sep}sources${path.sep}`)) {
        errors.push(`公开站构建污染: dist/ 包含禁止文件 ${path.relative(root, f)}`);
      }
    }
    const mobileEntryOk = await pathExists(path.join(root, 'dist', 'm', 'index.html'));
    const apiCatalogOk = await pathExists(path.join(root, 'dist', 'api', 'catalog.json'));
    let missingApiBooks = 0;
    for (const book of BOOKS_CATALOG) {
      if (!(await pathExists(path.join(root, 'dist', 'api', 'books', `${book.slug}.json`)))) {
        missingApiBooks += 1;
      }
    }
    if (!mobileEntryOk) {
      warnings.push('dist/m/index.html 不存在（请通过 npm run build 同步装配移动端同构入口）');
    }
    if (!apiCatalogOk || missingApiBooks > 0) {
      warnings.push(
        `dist/api/ 静态接口不完整（catalog.json=${apiCatalogOk ? '✓' : '✗'}，缺失单书 JSON=${missingApiBooks}）`
      );
    }
    console.log(
      `dist/ 检查通过：${distFiles.length} 个文件，合计 ${(totalDistBytes / 1024).toFixed(1)} KB（/m/：${mobileEntryOk ? '已装配' : '缺失'}，/api/：${apiCatalogOk && missingApiBooks === 0 ? `${BOOKS_CATALOG.length}部就绪` : '不完整'}）`
    );
  } else {
    console.log('dist/ 尚未构建（可运行 npm run build 后复查）');
  }

  // 2. Verify isomorphic mobile app build cleanliness
  console.log('\n--- 2. 移动端同构包（apps/mobile/dist/）构建纯净度检查 ---');
  const mobileDistDir = path.join(root, 'apps', 'mobile', 'dist');
  const mobileDistFiles = await listFilesRecursive(mobileDistDir);
  if (mobileDistFiles.length > 0) {
    let totalMobileBytes = 0;
    for (const f of mobileDistFiles) {
      totalMobileBytes += (await fs.stat(f)).size;
      if (/\.(mp3|wav|mp4|mov)$/.test(f) || f.includes(`${path.sep}sources${path.sep}`)) {
        errors.push(`移动端构建污染: apps/mobile/dist/ 包含禁止文件 ${path.relative(root, f)}`);
      }
    }
    console.log(
      `apps/mobile/dist/ 检查通过：${mobileDistFiles.length} 个文件，合计 ${(totalMobileBytes / 1024).toFixed(1)} KB`
    );
  } else {
    console.log('apps/mobile/dist/ 尚未构建（可运行 npm run mobile:build 后复查）');
  }

  // 3. Verify Git boundary
  console.log('\n--- 3. Git 同步边界检查 ---');
  try {
    const { stdout } = await execFileAsync('git', ['status', '--short']);
    const lines = stdout
      .split('\n')
      .map((l) => l.trimEnd())
      .filter(Boolean);
    const forbiddenTracked = lines.filter((line) => {
      if (/^\s*D\s+/.test(line)) return false;
      const target = line.slice(3);
      return (
        /(^|\/)\.cache\//.test(target) ||
        /^artifacts\/sources\//.test(target) ||
        /\.(key|jks|keystore)$/.test(target) ||
        /:Zone\.Identifier$/.test(target) ||
        /\/\.swc\//.test(target) ||
        /\.(mp3|wav|ogg|mp4|mov)$/.test(target)
      );
    });
    if (forbiddenTracked.length > 0) {
      for (const bad of forbiddenTracked) {
        errors.push(`Git 边界违规（不应入库的本地源、密钥或媒体文件）: ${bad}`);
      }
    } else {
      console.log('Git 边界检查通过：无本地原书底本、证书密钥或大体积临时文件待入库');
    }
  } catch {
    console.log('跳过 Git 检查（当前目录不可执行 git status）');
  }

  if (warnings.length > 0) {
    console.log('\n⚠️ 告警项：');
    for (const w of warnings) console.log(`  - ${w}`);
  }

  if (errors.length > 0) {
    console.error('\n❌ 发现工程边界错误：');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log('\n✅ 全部深度解读专栏与工程边界审计通过。\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
