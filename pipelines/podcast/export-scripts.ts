import fs from 'node:fs/promises';
import path from 'node:path';
import {
  PODCAST_EPISODES,
  getPodcastEpisodeByBookSlug,
} from '../../content/podcast/registry.ts';
import { formatMarkdownPodcastScript } from '../../content/podcast/script.ts';
import {
  SOLO_PODCAST_EPISODES,
  getSoloPodcastEpisodeByBookSlug,
} from '../../content/podcast/soloRegistry.ts';
import { formatMarkdownSoloPodcastScript } from '../../content/podcast/soloScript.ts';

function readArg(args: string[], flag: string): string | null {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) {
    return args[idx + 1];
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const targetSlug = readArg(args, '--book');
  const artifactsRoot = path.resolve(process.cwd(), 'artifacts');

  const dualEpisodes = targetSlug
    ? (() => {
        const found = getPodcastEpisodeByBookSlug(targetSlug);
        return found ? [found] : [];
      })()
    : PODCAST_EPISODES;

  const soloEpisodes = targetSlug
    ? (() => {
        const found = getSoloPodcastEpisodeByBookSlug(targetSlug);
        return found ? [found] : [];
      })()
    : SOLO_PODCAST_EPISODES;

  if (targetSlug && dualEpisodes.length === 0 && soloEpisodes.length === 0) {
    throw new Error(`未找到书目 ${targetSlug} 的播客演播稿。`);
  }

  for (const episode of dualEpisodes) {
    const outDir = path.join(artifactsRoot, episode.bookSlug, 'podcast');
    await fs.mkdir(outDir, { recursive: true });
    const outPath = path.join(outDir, 'script.md');
    const markdown = formatMarkdownPodcastScript(episode);
    await fs.writeFile(outPath, `${markdown}\n`, 'utf8');
    console.log(`[exported] artifacts/${episode.bookSlug}/podcast/script.md`);
  }

  for (const episode of soloEpisodes) {
    const outDir = path.join(artifactsRoot, episode.bookSlug, 'podcast');
    await fs.mkdir(outDir, { recursive: true });
    const outPath = path.join(outDir, 'solo-script.md');
    const markdown = formatMarkdownSoloPodcastScript(episode);
    await fs.writeFile(outPath, `${markdown}\n`, 'utf8');
    console.log(`[exported] artifacts/${episode.bookSlug}/podcast/solo-script.md`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
