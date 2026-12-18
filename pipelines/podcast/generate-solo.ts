import 'dotenv/config';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import type { SoloVoiceGender } from '../../content/podcast/soloTypes.ts';
import type { PodcastTtsProvider } from '../../content/podcast/types.ts';
import { synthesizeSoloPodcastEpisode } from './soloTtsEngine.ts';

function readArg(args: string[], flag: string, fallback: string): string {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) {
    return args[idx + 1];
  }
  return fallback;
}

async function main() {
  const args = process.argv.slice(2);
  const bookSlug = readArg(args, '--book', 'amusing-ourselves-to-death');
  const providerArg = readArg(args, '--provider', 'fish');
  const voiceArg = readArg(args, '--voice', 'default');
  const useCache = !args.includes('--no-cache');

  const episode = getSoloPodcastEpisodeByBookSlug(bookSlug);
  if (!episode) {
    throw new Error(`未找到书目 ${bookSlug} 对应的单人播客演播稿。`);
  }

  const targets: PodcastTtsProvider[] =
    providerArg === 'both'
      ? ['fish', 'edge']
      : providerArg === 'edge'
        ? ['edge']
        : ['fish'];

  const voiceTargets: Array<SoloVoiceGender | undefined> =
    voiceArg === 'both'
      ? ['male', 'female']
      : voiceArg === 'male' || voiceArg === 'female'
        ? [voiceArg]
        : [undefined];

  for (const voiceOverride of voiceTargets) {
    for (const target of targets) {
      const result = await synthesizeSoloPodcastEpisode(
        episode,
        target,
        (msg) => console.log(msg),
        { useCache, voiceOverride }
      );
      console.log(
        `[done] solo-${voiceOverride ?? 'default'}-${target} (${result.voice}): ${result.mp3Path} | beats=${result.totalBeats} | duration=${result.durationSec}s | size=${(result.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
