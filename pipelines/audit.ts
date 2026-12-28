import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { countDatasetChars } from '../content/reading/filters.ts';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import { getSoloPodcastEpisodeByBookSlug } from '../content/podcast/soloRegistry.ts';
import { countSoloSpokenCharacters } from '../content/podcast/soloScript.ts';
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

async function auditSoloTracks(bookSlug: string): Promise<string> {
  const soloEp = getSoloPodcastEpisodeByBookSlug(bookSlug);
  const pDir = path.join(process.cwd(), 'artifacts', bookSlug, 'podcast');
  if (!soloEp) return '未建稿';

  const stems = [
    { stem: 'solo-male-fish', label: '男声' },
    { stem: 'solo-female-fish', label: '女声' },
    { stem: 'solo-fish', label: soloEp.host.voice === 'female' ? '女声' : '男声' },
  ];

  const ready: string[] = [];
  for (const item of stems) {
    const mp3Ok = await pathExists(path.join(pDir, `${item.stem}.mp3`));
    const timOk = await pathExists(path.join(pDir, `${item.stem}.timings.json`));
    if (mp3Ok && timOk) {
      const raw = await fs.readFile(path.join(pDir, `${item.stem}.timings.json`), 'utf8');
      const parsed = JSON.parse(raw) as { durationSec?: number };
      const mins =
        typeof parsed.durationSec === 'number'
          ? `${(parsed.durationSec / 60).toFixed(1)}m`
          : '✓';
      ready.push(`${item.label}(${mins})`);
    }
  }
  const chars = countSoloSpokenCharacters(soloEp.segments);
  return ready.length > 0 ? `${chars}字/${ready.join('+')}` : `${chars}字/待合成`;
}

async function auditVideo(bookSlug: string): Promise<string> {
  const vDir = path.join(process.cwd(), 'artifacts', bookSlug, 'video');
  const entries = (await pathExists(vDir)) ? await fs.readdir(vDir) : [];
  const hasStoryboard = entries.some((f) => f.endsWith('storyboard.json'));
  const hasFinal = entries.some((f) => f.endsWith('final.mp4'));
  const frames = await listFilesRecursive(path.join(vDir, 'frames'));
  const pngCount = frames.filter((f) => f.endsWith('.png')).length;

  if (hasFinal) return `成片(${pngCount}图)`;
  if (hasStoryboard) return `分镜(${pngCount}图)`;
  return '预留';
}

async function main() {
  const root = process.cwd();
  const warnings: string[] = [];
  const errors: string[] = [];

  console.log('\n=== deepread-hub 全仓产物与工程边界审计 ===\n');
  console.log(
    `${'书目 Slug'.padEnd(28)} | ${'原稿'.padEnd(4)} | ${'产物1(专栏/评分)'.padEnd(18)} | ${'产物2&3(单人播客)'.padEnd(22)} | 产物4(视频)`
  );
  console.log('-'.repeat(98));

  for (const book of BOOKS_CATALOG) {
    const srcOk = await pathExists(path.join(root, 'artifacts', 'sources', `${book.slug}.md`));
    const readingAudit = auditReadingColumn(book);
    const soloSummary = await auditSoloTracks(book.slug);
    const videoSummary = await auditVideo(book.slug);

    warnings.push(...readingAudit.warnings);

    console.log(
      `${book.slug.padEnd(28)} | ${(srcOk ? '✓' : '✗').padEnd(4)} | ${readingAudit.summary.padEnd(18)} | ${soloSummary.padEnd(22)} | ${videoSummary}`
    );
  }

  // 1. Verify public web isolation (apps/web + content/reading must not import podcast/pipelines/artifacts)
  console.log('\n--- 1. 公开站隔离检查 ---');
  const webFiles = [
    ...(await listFilesRecursive(path.join(root, 'apps', 'web'))),
    ...(await listFilesRecursive(path.join(root, 'content', 'reading'))),
  ].filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'));

  for (const file of webFiles) {
    const text = await fs.readFile(file, 'utf8');
    if (/@content\/podcast|content\/podcast|@pipelines\/|pipelines\/|artifacts\//.test(text)) {
      errors.push(
        `公开站隔离违规: ${path.relative(root, file)} 引用了 podcast、pipelines 或 artifacts 模块`
      );
    }
  }

  const distFiles = await listFilesRecursive(path.join(root, 'dist'));
  if (distFiles.length > 0) {
    let totalDistBytes = 0;
    for (const f of distFiles) {
      totalDistBytes += (await fs.stat(f)).size;
      if (/\.(mp3|wav|mp4|mov)$/.test(f) || f.includes(`${path.sep}sources${path.sep}`)) {
        errors.push(`公开站构建污染: dist/ 包含禁止文件 ${path.relative(root, f)}`);
      }
    }
    console.log(
      `dist/ 检查通过：${distFiles.length} 个文件，合计 ${(totalDistBytes / 1024).toFixed(1)} KB`
    );
  } else {
    console.log('dist/ 尚未构建（可运行 npm run build 后复查）');
  }

  // 2. Verify Git boundary (no large binary audio/video, raw sources, frames, or cache tracked)
  console.log('\n--- 2. Git 同步边界检查 ---');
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
        /^artifacts\/bgm\//.test(target) ||
        /^artifacts\/.*\.(mp3|wav|ogg|mp4|mov)$/.test(target) ||
        /^artifacts\/.*\/video\/frames\//.test(target)
      );
    });
    if (forbiddenTracked.length > 0) {
      for (const bad of forbiddenTracked) {
        errors.push(`Git 边界违规（不应入库的大文件/本地源）: ${bad}`);
      }
    } else {
      console.log('Git 边界检查通过：无 .mp3/.mp4/sources/frames/.cache 待入库');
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

  console.log('\n✅ 全部工程边界与产物结构审计通过。\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
