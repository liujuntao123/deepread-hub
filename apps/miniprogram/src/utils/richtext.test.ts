import assert from 'node:assert/strict';
import test from 'node:test';
import { tokenizeInlineRichText } from './richtext';

test('tokenizeInlineRichText splits plain text, bold spans, and inline code spans accurately', () => {
  const tokens = tokenizeInlineRichText(
    '先看**核心论点**，再核对 `BOOK_DATASET` 与 **结语**。'
  );
  assert.deepEqual(tokens, [
    { kind: 'text', value: '先看' },
    { kind: 'bold', value: '核心论点' },
    { kind: 'text', value: '，再核对 ' },
    { kind: 'code', value: 'BOOK_DATASET' },
    { kind: 'text', value: ' 与 ' },
    { kind: 'bold', value: '结语' },
    { kind: 'text', value: '。' },
  ]);
});

test('tokenizeInlineRichText keeps plain text intact when no inline markers exist', () => {
  const tokens = tokenizeInlineRichText('普通段落文本');
  assert.deepEqual(tokens, [{ kind: 'text', value: '普通段落文本' }]);
});
