import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS_CATALOG } from '../reading/registry';
import { CUE_TO_FISH_TAG, parsePodcastTextTokens, toPlainReadableText } from './script';
import { SOLO_PODCAST_EPISODES, getSoloPodcastEpisodeByBookSlug } from './soloRegistry';
import {
  computeSoloRhythmStats,
  formatMarkdownSoloPodcastScript,
  toSoloFishChunks,
} from './soloScript';

const EXTERNAL_CONTEXT_LEAKAGE_PATTERNS: RegExp[] = [
  /Key20/i,
  /论证地图/,
  /洞见概览/,
  /深度领读集/,
  /页面里/,
];

const SPOKEN_STYLE_CLICHE_PATTERNS: RegExp[] = [
  /振聋发聩/,
  /摄人心魄/,
  /一锤定音/,
  /破圈/,
  /太扎心了/,
  /笑死人/,
  /堪称经典/,
];

const UNTRANSLATED_ENGLISH_PROSODY_PATTERN = /\b[A-Za-z]{8,}\b|\b[A-Za-z]{2,}\s+[A-Za-z]{2,}\b/;

test('toSoloFishChunks keeps natural voice baseline without forced defaultToneTag and preserves inline short pause', () => {
  const chunks = toSoloFishChunks(
    '先回到现场。[pause:short][cue:emphasis] 思考不是表演艺术。'
  );
  assert.deepEqual(chunks, [
    { kind: 'speech', text: '先回到现场。 [short pause] [emphasis] 思考不是表演艺术。' },
  ]);
});

test('all solo podcast episodes meet fine-grained rhythm, pause, cue, and full-book coverage standards', () => {
  assert.ok(SOLO_PODCAST_EPISODES.length >= 1);

  for (const episode of SOLO_PODCAST_EPISODES) {
    const book = BOOKS_CATALOG.find((b) => b.slug === episode.bookSlug);
    assert.ok(book, `Missing reading book for solo episode ${episode.bookSlug}`);
    assert.equal(getSoloPodcastEpisodeByBookSlug(episode.bookSlug)?.id, episode.id);
    assert.equal(episode.acts.length, 7);

    const stats = computeSoloRhythmStats(episode);
    assert.ok(stats.totalBeats >= 80, `Expected >=80 fine-grained beats, got ${stats.totalBeats}`);
    assert.ok(
      stats.spokenChars >= 3500 && stats.spokenChars <= 8500,
      `Expected 3500-8500 spoken chars, got ${stats.spokenChars}`
    );
    assert.ok(
      stats.maxRatePercent - stats.minRatePercent >= 12,
      `Expected wide human tempo range (>=12%), got ${stats.minRatePercent}%..${stats.maxRatePercent}%`
    );
    assert.ok(
      stats.distinctRateCount >= 8,
      `Expected >=8 distinct speed levels for rich pacing, got ${stats.distinctRateCount}`
    );
    assert.ok(
      stats.avgPauseMs >= 380 && stats.avgPauseMs <= 780,
      `Expected natural average inter-beat pause (380-780ms), got ${stats.avgPauseMs}ms`
    );

    // Check every beat for valid cues, no leakage, no cliches, and breathable length
    for (const seg of episode.segments) {
      for (const beat of seg.beats) {
        const tokens = parsePodcastTextTokens(beat.text);
        for (const token of tokens) {
          if (token.type === 'cue') {
            assert.ok(
              Boolean(CUE_TO_FISH_TAG[token.value]),
              `Unknown cue [cue:${token.value}] in ${seg.id}`
            );
          }
        }
        const plain = toPlainReadableText(beat.text);
        assert.ok(
          plain.length <= 85,
          `${seg.id} beat too long for fine-grained rhythm (${plain.length} chars): ${plain}`
        );
        for (const p of EXTERNAL_CONTEXT_LEAKAGE_PATTERNS) {
          assert.equal(p.test(plain), false, `${seg.id} leaked external UI text: ${plain}`);
        }
        for (const p of SPOKEN_STYLE_CLICHE_PATTERNS) {
          assert.equal(p.test(plain), false, `${seg.id} used cliche: ${plain}`);
        }
        assert.equal(
          UNTRANSLATED_ENGLISH_PROSODY_PATTERN.test(plain),
          false,
          `${seg.id} contains untranslated English hurting TTS prosody: ${plain}`
        );
      }
    }

    // Verify full-book chapter coverage derived from reading dataset
    const allRefs = episode.segments.flatMap((s) => s.sourceRefs).join(' ');
    for (const ch of book.dataset.chapters) {
      if (ch.chapterTitle.includes('后记') && ch.chapterTitle.includes('附录')) {
        assert.ok(allRefs.includes('后记'), `${episode.bookSlug}: Missing 后记 coverage`);
        assert.ok(allRefs.includes('附录'), `${episode.bookSlug}: Missing 附录 coverage`);
      } else if (ch.indexLabel === '前言') {
        assert.ok(allRefs.includes('前言'), `${episode.bookSlug}: Missing 前言 coverage`);
      } else if (ch.indexLabel === '序言') {
        assert.ok(allRefs.includes('序言'), `${episode.bookSlug}: Missing 序言 coverage`);
      } else if (ch.indexLabel === '结语') {
        assert.ok(allRefs.includes('结语'), `${episode.bookSlug}: Missing 结语 coverage`);
      } else if (/^\d+$/.test(ch.indexLabel)) {
        const ref = `第${Number.parseInt(ch.indexLabel, 10)}章`;
        assert.ok(allRefs.includes(ref), `${episode.bookSlug}: Missing ${ref} coverage`);
      }
    }

    const md = formatMarkdownSoloPodcastScript(episode);
    assert.ok(md.includes('单人主播与精细节奏配置'));
    assert.ok(md.includes('语速动态区间'));
  }
});
