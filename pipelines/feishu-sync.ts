import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import type { BookEntry, ColumnArticle } from '../content/reading/types.ts';

const execFileAsync = promisify(execFile);

export const FEISHU_MAX_CELL_CHARS = 95_000;

export interface FeishuBitableConfig {
  baseName: string;
  baseToken: string;
  booksTableId: string;
  articlesTableId: string;
  baseUrl: string;
  apiBase: string;
}

export const BOOKS_TABLE_NAME = '书目总表';
export const ARTICLES_TABLE_NAME = '连载专栏';

export const BOOKS_TABLE_FIELDS = [
  { name: 'slug', type: 'text', description: '书目唯一标识（与仓库 bookSlug 一致）' },
  { name: 'title', type: 'text', description: '书名' },
  { name: 'originalTitle', type: 'text', description: '原书名' },
  { name: 'author', type: 'text', description: '作者' },
  { name: 'translator', type: 'text', description: '译者' },
  { name: 'publisherInfo', type: 'text', description: '出版信息' },
  { name: 'publicationYear', type: 'text', description: '出版年份' },
  { name: 'category', type: 'text', description: '主题分类' },
  { name: 'readingTimeLabel', type: 'text', description: '预计阅读时间文案' },
  { name: 'premiseHook', type: 'text', description: '引入钩子' },
  { name: 'oneLineVerdict', type: 'text', description: '一句话客观总评' },
  { name: 'coreThesis', type: 'text', description: '核心论点' },
  { name: 'overallScore', type: 'number', style: { type: 'plain', precision: 1 } },
  { name: 'articleCount', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'totalChars', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'totalReadingMinutes', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'sortOrder', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'published', type: 'checkbox' },
  { name: 'contentHash', type: 'text', description: '整书内容 SHA-256 短哈希（客户端增量同步依据）' },
  { name: 'decisionCardJson', type: 'text', description: '30秒阅读决策卡完整 JSON' },
];

export const ARTICLES_TABLE_FIELDS = [
  { name: 'articleKey', type: 'text', description: '唯一键：bookSlug::articleId' },
  { name: 'bookSlug', type: 'text', description: '所属书目 slug' },
  { name: 'articleId', type: 'text', description: '篇目 ID（如 art-01）' },
  { name: 'indexLabel', type: 'text', description: '两位序号标签（如 01）' },
  { name: 'title', type: 'text', description: '完整篇目标题' },
  { name: 'shortLabel', type: 'text', description: '目录短标题' },
  { name: 'sourceRange', type: 'text', description: '原书章节范围' },
  { name: 'readingMinutes', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'leadSummary', type: 'text', description: '导语摘要' },
  { name: 'sortOrder', type: 'number', style: { type: 'plain', precision: 0 } },
  { name: 'blocksJson', type: 'text', description: '结构化正文块 JSON（ArticleBlock[]）' },
];

export function computeBookContentHash(book: BookEntry): string {
  const payload = JSON.stringify({
    slug: book.slug,
    title: book.title,
    originalTitle: book.originalTitle,
    author: book.author,
    translator: book.translator || '',
    publisherInfo: book.publisherInfo,
    publicationYear: book.publicationYear,
    category: book.category,
    readingTimeLabel: book.readingTimeLabel,
    premiseHook: book.premiseHook,
    oneLineVerdict: book.oneLineVerdict,
    coreThesis: book.coreThesis,
    stats: book.stats,
    dataset: book.dataset,
  });
  return createHash('sha256').update(payload).digest('hex').slice(0, 16);
}

export function buildBookRecordFields(
  book: BookEntry,
  sortOrder: number,
  contentHash: string
): Record<string, unknown> {
  const decisionCardJson = JSON.stringify(book.dataset.decisionCard);
  if (decisionCardJson.length > FEISHU_MAX_CELL_CHARS) {
    throw new Error(
      `${book.slug}: decisionCardJson (${decisionCardJson.length} chars) exceeds Feishu cell safety limit (${FEISHU_MAX_CELL_CHARS})`
    );
  }
  return {
    slug: book.slug,
    title: book.title,
    originalTitle: book.originalTitle,
    author: book.author,
    translator: book.translator || '',
    publisherInfo: book.publisherInfo,
    publicationYear: book.publicationYear,
    category: book.category,
    readingTimeLabel: book.readingTimeLabel,
    premiseHook: book.premiseHook,
    oneLineVerdict: book.oneLineVerdict,
    coreThesis: book.coreThesis,
    overallScore: book.stats.overallScore,
    articleCount: book.stats.articleCount,
    totalChars: book.stats.totalChars,
    totalReadingMinutes: book.stats.totalReadingMinutes,
    sortOrder,
    published: true,
    contentHash,
    decisionCardJson,
  };
}

export function buildArticleRecordFields(
  bookSlug: string,
  article: ColumnArticle,
  sortOrder: number
): Record<string, unknown> {
  const blocksJson = JSON.stringify(article.blocks);
  if (blocksJson.length > FEISHU_MAX_CELL_CHARS) {
    throw new Error(
      `${bookSlug}::${article.id}: blocksJson (${blocksJson.length} chars) exceeds Feishu cell safety limit (${FEISHU_MAX_CELL_CHARS})`
    );
  }
  return {
    articleKey: `${bookSlug}::${article.id}`,
    bookSlug,
    articleId: article.id,
    indexLabel: article.indexLabel,
    title: article.title,
    shortLabel: article.shortLabel,
    sourceRange: article.sourceRange,
    readingMinutes: article.readingMinutes,
    leadSummary: article.leadSummary,
    sortOrder,
    blocksJson,
  };
}

function getConfigPath(root = process.cwd()): string {
  return path.join(root, 'content', 'reading', 'feishu.config.json');
}

async function readFeishuConfig(root = process.cwd()): Promise<FeishuBitableConfig> {
  const raw = await fs.readFile(getConfigPath(root), 'utf8');
  return JSON.parse(raw) as FeishuBitableConfig;
}

async function writeFeishuConfig(
  cfg: FeishuBitableConfig,
  root = process.cwd()
): Promise<void> {
  await fs.writeFile(getConfigPath(root), `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');
}

async function runLarkCli(args: string[]): Promise<Record<string, unknown>> {
  const env = {
    ...process.env,
    LARK_CLI_NO_PROXY: process.env.LARK_CLI_USE_PROXY === '1' ? '0' : '1',
  };
  const { stdout, stderr } = await execFileAsync('lark-cli', args, {
    env,
    maxBuffer: 20 * 1024 * 1024,
  });
  const text = stdout.trim();
  if (!text) {
    throw new Error(`lark-cli returned empty output. stderr: ${stderr}`);
  }
  const parsed = JSON.parse(text) as Record<string, unknown>;
  if (parsed.ok === false) {
    const errObj = parsed.error as Record<string, unknown> | undefined;
    const hint = errObj?.hint ? `\nHint: ${String(errObj.hint)}` : '';
    throw new Error(
      `lark-cli failed (${String(errObj?.code || 'unknown')}): ${String(errObj?.message || text)}${hint}`
    );
  }
  return parsed;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runLarkCliWithRetry(
  args: string[],
  maxAttempts = 3
): Promise<Record<string, unknown>> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await runLarkCli(args);
    } catch (err) {
      lastError = err;
      const msg = String(err instanceof Error ? err.message : err);
      if (msg.includes('1254291') && attempt < maxAttempts) {
        await sleep(600 * attempt);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function extractTextCell(val: unknown): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object' && 'text' in item) {
          return String((item as { text: unknown }).text || '');
        }
        return '';
      })
      .join('');
  }
  return '';
}

interface ExistingRecordSummary {
  recordId: string;
  fields: Record<string, unknown>;
}

async function listAllRecords(
  baseToken: string,
  tableId: string,
  identity: string,
  fieldNames: string[]
): Promise<ExistingRecordSummary[]> {
  const results: ExistingRecordSummary[] = [];
  let offset = 0;
  const limit = 200;

  while (true) {
    const args = [
      'base',
      '+record-list',
      '--as',
      identity,
      '--base-token',
      baseToken,
      '--table-id',
      tableId,
      '--format',
      'json',
      '--limit',
      String(limit),
      '--offset',
      String(offset),
    ];
    for (const f of fieldNames) {
      args.push('--field-id', f);
    }

    const res = await runLarkCli(args);
    const data = (res.data || res) as Record<string, unknown>;
    const rawList =
      (Array.isArray(data.records) && data.records) ||
      (Array.isArray(data.items) && data.items) ||
      [];

    for (const item of rawList) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const recordId = String(rec.record_id || rec.id || '');
      const fields = (rec.fields && typeof rec.fields === 'object'
        ? rec.fields
        : {}) as Record<string, unknown>;
      if (recordId) {
        results.push({ recordId, fields });
      }
    }

    const hasMore = Boolean(data.has_more);
    if (!hasMore || rawList.length < limit) break;
    offset += limit;
  }

  return results;
}

async function handleInit(identity: string): Promise<void> {
  const current = await readFeishuConfig();
  if (current.baseToken) {
    console.log(
      `已有配置 baseToken=${current.baseToken}（${current.baseUrl || current.baseName}）。如需重建，请先清空 content/reading/feishu.config.json 中的 baseToken。`
    );
    return;
  }

  console.log(`\n正在通过 lark-cli (--as ${identity}) 创建飞书多维表格「${current.baseName}」...`);
  const baseRes = await runLarkCli([
    'base',
    '+base-create',
    '--as',
    identity,
    '--name',
    current.baseName,
    '--time-zone',
    'Asia/Shanghai',
    '--table-name',
    BOOKS_TABLE_NAME,
    '--fields',
    JSON.stringify(BOOKS_TABLE_FIELDS),
  ]);

  const baseData = (baseRes.data || baseRes) as Record<string, unknown>;
  const baseToken = String(baseData.base_token || baseData.app_token || '');
  const booksTableId = String(
    baseData.table_id ||
      baseData.default_table_id ||
      (baseData.table as Record<string, unknown> | undefined)?.table_id ||
      ''
  );
  const baseUrl = String(baseData.url || '');

  if (!baseToken || !booksTableId) {
    throw new Error(`Unexpected +base-create response: ${JSON.stringify(baseRes)}`);
  }

  console.log(`✓ 已创建多维表格与「${BOOKS_TABLE_NAME}」: baseToken=${baseToken}, tableId=${booksTableId}`);

  const articlesRes = await runLarkCli([
    'base',
    '+table-create',
    '--as',
    identity,
    '--base-token',
    baseToken,
    '--name',
    ARTICLES_TABLE_NAME,
    '--fields',
    JSON.stringify(ARTICLES_TABLE_FIELDS),
  ]);
  const articlesData = (articlesRes.data || articlesRes) as Record<string, unknown>;
  const articlesTableId = String(
    articlesData.table_id ||
      (articlesData.table as Record<string, unknown> | undefined)?.table_id ||
      ''
  );
  if (!articlesTableId) {
    throw new Error(`Unexpected +table-create response: ${JSON.stringify(articlesRes)}`);
  }

  const nextConfig: FeishuBitableConfig = {
    ...current,
    baseToken,
    booksTableId,
    articlesTableId,
    baseUrl,
  };
  await writeFeishuConfig(nextConfig);

  console.log(`✓ 已创建「${ARTICLES_TABLE_NAME}」: tableId=${articlesTableId}`);
  console.log(`✓ 已写入配置至 content/reading/feishu.config.json`);
  if (baseUrl) {
    console.log(`🔗 多维表格链接：${baseUrl}`);
  }
  console.log('\n下一步：');
  console.log('1. 运行 npm run feishu:sync 将全部书目与连载写入多维表格；');
  console.log('2. 在飞书多维表格右上角「…」→「添加文档应用」中，为你的「只读 Reader 应用」授予「可阅读」权限；');
  console.log('3. 将只读应用的 FEISHU_READER_APP_ID / FEISHU_READER_APP_SECRET 配置到 GitHub Secrets 即可自动打入正式签名 APK。');
}

async function handleSync(options: {
  identity: string;
  dryRun: boolean;
  force: boolean;
}): Promise<void> {
  const cfg = await readFeishuConfig();

  console.log('\n=== deepread-hub → 飞书多维表格同步 ===\n');
  console.log(
    `${'书目 Slug'.padEnd(26)} | ${'篇数'.padEnd(6)} | ${'最大单格字数'.padEnd(12)} | ContentHash`
  );
  console.log('-'.repeat(72));

  const prepared = BOOKS_CATALOG.map((book, idx) => {
    const contentHash = computeBookContentHash(book);
    const bookFields = buildBookRecordFields(book, idx + 1, contentHash);
    const articles = book.dataset.articles.map((art, artIdx) => ({
      articleKey: `${book.slug}::${art.id}`,
      fields: buildArticleRecordFields(book.slug, art, artIdx + 1),
    }));

    const maxCellLen = Math.max(
      String(bookFields.decisionCardJson).length,
      ...articles.map((a) => String(a.fields.blocksJson).length)
    );

    console.log(
      `${book.slug.padEnd(26)} | ${`${articles.length} 篇`.padEnd(6)} | ${`${maxCellLen} chars`.padEnd(12)} | ${contentHash}`
    );

    return { book, contentHash, bookFields, articles };
  });

  if (options.dryRun) {
    console.log(
      `\n✅ Dry-run 校验通过：共 ${prepared.length} 本书、${prepared.reduce((sum, b) => sum + b.articles.length, 0)} 篇连载，全部单元格均远低于飞书 100,000 字符上限。`
    );
    return;
  }

  if (!cfg.baseToken || !cfg.booksTableId || !cfg.articlesTableId) {
    throw new Error(
      'content/reading/feishu.config.json 尚未初始化 baseToken/tableId。请先运行：lark-cli auth login && npm run feishu:init'
    );
  }

  const existingBooks = await listAllRecords(
    cfg.baseToken,
    cfg.booksTableId,
    options.identity,
    ['slug', 'contentHash']
  );
  const existingBookBySlug = new Map<string, { recordId: string; hash: string }>();
  for (const rec of existingBooks) {
    const slug = extractTextCell(rec.fields.slug);
    const hash = extractTextCell(rec.fields.contentHash);
    if (slug) {
      existingBookBySlug.set(slug, { recordId: rec.recordId, hash });
    }
  }

  const existingArticles = await listAllRecords(
    cfg.baseToken,
    cfg.articlesTableId,
    options.identity,
    ['articleKey']
  );
  const existingArticleByKey = new Map<string, string>();
  for (const rec of existingArticles) {
    const key = extractTextCell(rec.fields.articleKey);
    if (key) {
      existingArticleByKey.set(key, rec.recordId);
    }
  }

  let updatedBooks = 0;
  let skippedBooks = 0;
  let updatedArticles = 0;

  for (const item of prepared) {
    const prev = existingBookBySlug.get(item.book.slug);
    if (prev && prev.hash === item.contentHash && !options.force) {
      skippedBooks += 1;
      console.log(`↷ 跳过未变更书目：${item.book.slug} (${item.contentHash})`);
      continue;
    }

    // Write all articles first so clients fetching books table by contentHash never see missing chapters
    for (const art of item.articles) {
      const existingRecId = existingArticleByKey.get(art.articleKey);
      const args = [
        'base',
        '+record-upsert',
        '--as',
        options.identity,
        '--base-token',
        cfg.baseToken,
        '--table-id',
        cfg.articlesTableId,
        '--json',
        JSON.stringify(art.fields),
      ];
      if (existingRecId) {
        args.push('--record-id', existingRecId);
      }
      await runLarkCliWithRetry(args);
      updatedArticles += 1;
    }

    const bookArgs = [
      'base',
      '+record-upsert',
      '--as',
      options.identity,
      '--base-token',
      cfg.baseToken,
      '--table-id',
      cfg.booksTableId,
      '--json',
      JSON.stringify(item.bookFields),
    ];
    if (prev?.recordId) {
      bookArgs.push('--record-id', prev.recordId);
    }
    await runLarkCliWithRetry(bookArgs);
    updatedBooks += 1;
    console.log(`✓ 已同步书目：${item.book.slug}（含 ${item.articles.length} 篇连载）`);
  }

  console.log(
    `\n✅ 同步完成：更新 ${updatedBooks} 本书 / ${updatedArticles} 篇连载，跳过未变更 ${skippedBooks} 本。`
  );
}

async function main() {
  const argv = process.argv.slice(2);
  const cmd = argv[0] || 'sync';
  const dryRun = argv.includes('--dry-run');
  const force = argv.includes('--force');
  const asIndex = argv.indexOf('--as');
  const identity = asIndex >= 0 && argv[asIndex + 1] ? argv[asIndex + 1] : 'user';

  if (cmd === 'init') {
    await handleInit(identity);
    return;
  }
  if (cmd === 'sync') {
    await handleSync({ identity, dryRun, force });
    return;
  }

  console.error(`Unknown command: ${cmd}. Use "init" or "sync [--dry-run] [--force] [--as user|bot]".`);
  process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error('\n❌ 飞书同步执行失败：', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
