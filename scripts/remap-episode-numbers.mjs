/**
 * remap-episode-numbers.mjs
 *
 * Reads an existing flat catalog.json, re-runs the episode-number regex
 * matchers against each episode's title and description, updates the
 * `episode_number` field in place, then writes the file back.
 *
 * No API calls. No API key. No playlist ID needed.
 *
 * Usage:
 *   node scripts/remap-episode-numbers.mjs [options]
 *
 * Options:
 *   -i, --in   Input JSON file   (default: public/data/catalog.json)
 *   -o, --out  Output JSON file  (default: same as --in)
 *   -h, --help Show this help message
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const defaultFile = path.join(projectRoot, 'public/data/catalog.json');

function parseArgs(argv) {
    const args = { input: defaultFile, output: null, help: false };

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--in' || arg === '-i') {
            args.input = path.resolve(argv[i + 1] ?? '');
            i += 1;
        } else if (arg === '--out' || arg === '-o') {
            args.output = path.resolve(argv[i + 1] ?? '');
            i += 1;
        } else if (arg === '--help' || arg === '-h') {
            args.help = true;
        }
    }

    // Default output = same as input
    if (!args.output) args.output = args.input;

    return args;
}

function printHelp() {
    console.log(`Usage: node scripts/remap-episode-numbers.mjs [options]

Re-runs episode-number matchers on an existing catalog.json (no API calls).

Options:
  -i, --in   Input JSON file   (default: public/data/catalog.json)
  -o, --out  Output JSON file  (default: same as --in)
  -h, --help Show this help message
`);
}

const MATCHERS = [
    /episode\s{0,2}(\d+)/i,
    /ep\s{0,2}(\d+)/i,
    /ep\s?-\s?(\d+)/i,
    /episode - (\d+)/i,
    /FE (\d+)/i,
    /(\d+) - Full Episode/i,
    /Episodes No - (\d+)/i,
    /Episode No - (\d+)/i,
    /Episode No: (\d+)/i,
    /Episode No -(\d+)/i,
    /Episode - (\d+)/i,
    /EPISODE ! (\d+)/i
];

function getEpisodeNumberFromTitle(title) {
    if (!title) return null;
    for (const re of MATCHERS) {
        const m = title.match(re);
        if (m?.[1]) return parseInt(m[1], 10);
    }
    return null;
}

function getEpisodeNumberFromDescription(description) {
    if (!description) return null;
    for (const re of MATCHERS) {
        const m = description.match(re);
        if (m?.[1]) return parseInt(m[1], 10);
    }
    return null;
}

function getEpisodeNumber(title, description) {
    return (
        getEpisodeNumberFromTitle(title) ??
        getEpisodeNumberFromDescription(description) ??
        null
    );
}

async function main() {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
        printHelp();
        return;
    }

    const raw = await readFile(args.input, 'utf8');
    const episodes = JSON.parse(raw);

    if (!Array.isArray(episodes)) {
        throw new Error('Expected a flat JSON array of episodes. Pass the simplified catalog, not the raw export.');
    }

    let updated = 0;
    let alreadySet = 0;
    let stillNull = 0;

    const remapped = episodes.map((ep) => {
        const derived = getEpisodeNumber(ep.title, ep.description);

        if (derived !== ep.episode_number) {
            updated += 1;
        } else if (derived !== null) {
            alreadySet += 1;
        } else {
            stillNull += 1;
        }

        return { ...ep, episode_number: derived };
    });

    // Keep the same sort order: numbered episodes ascending, nulls at the end
    remapped.sort((a, b) => {
        const an = a.episode_number ?? Number.POSITIVE_INFINITY;
        const bn = b.episode_number ?? Number.POSITIVE_INFINITY;
        return an - bn;
    });

    const output = `${JSON.stringify(remapped, null, 2)}\n`;
    await writeFile(args.output, output, 'utf8');

    console.log(`Total episodes : ${remapped.length}`);
    console.log(`Updated        : ${updated}`);
    console.log(`Already correct: ${alreadySet}`);
    console.log(`Still null     : ${stillNull}`);
    console.log(`Written to     : ${args.output}`);
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
