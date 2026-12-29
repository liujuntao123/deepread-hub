import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimateRemainingMinutes,
  stripInlineMarkdown,
  wrapTextByChars,
} from './quoteCard';

test('stripInlineMarkdown removes bold and inline code syntax cleanly', () => {
  assert.equal(
    stripInlineMarkdown('记住**核心论点**与 `BOOK_DATASET` 边界'),
    '记住核心论点与 BOOK_DATASET 边界'
  );
});

test('wrapTextByChars respects maxLines and appends ellipsis when truncated', () => {
  const longText = '这是一段用于测试瑞士风格金句分享卡片自动换行和截断逻辑的长中文摘录文本内容。';
  const lines = wrapTextByChars(longText, 12, 2);
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith('…'));
});

test('estimateRemainingMinutes decreases monotonically with scroll percent', () => {
  assert.equal(estimateRemainingMinutes(6, 0), 6);
  assert.equal(estimateRemainingMinutes(6, 50), 3);
  assert.equal(estimateRemainingMinutes(6, 98), 0);
});
