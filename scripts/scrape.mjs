/**
 * scrape.mjs
 *
 * Fetches all videos from one or more YouTube playlist(s) via the googleapis
 * SDK and writes a flat catalog.json with the same shape as simplify-catalog.
 *
 * Usage:
 *   YOUTUBE_API_KEY=<key> node scripts/scrape.mjs \
 *     --playlist <ID>[,<ID>,...] \
 *     [--out public/data/catalog.json]
 *
 * Environment variables:
 *   YOUTUBE_API_KEY   Required. Your YouTube Data API v3 key.
 */

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
    const args = {
        playlistIds: [],
        output: path.join(projectRoot, 'public/data/catalog.json'),
        help: false,
    };

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--playlist' || arg === '-p') {
            const raw = argv[i + 1] ?? '';
            args.playlistIds = raw.split(',').map((s) => s.trim()).filter(Boolean);
            i += 1;
        } else if (arg === '--out' || arg === '-o') {
            args.output = path.resolve(argv[i + 1] ?? '');
            i += 1;
        } else if (arg === '--help' || arg === '-h') {
            args.help = true;
        }
    }

    return args;
}

function printHelp() {
    console.log(`Usage: YOUTUBE_API_KEY=<key> node scripts/scrape.mjs [options]

Fetches YouTube playlist(s) and writes a flat catalog.json.

Options:
  -p, --playlist  Comma-separated YouTube playlist ID(s)  (required)
  -o, --out       Output JSON file  (default: public/data/catalog.json)
  -h, --help      Show this help message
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
    return getEpisodeNumberFromTitle(title) ?? getEpisodeNumberFromDescription(description) ?? null;
}

async function scrapePlaylist(playlistId, youtube) {
    console.log(`Fetching playlist: ${playlistId}`);

    // --- Step 1: collect all playlist items ---
    const items = [];
    let nextPageToken = undefined;

    do {
        const res = await youtube.playlistItems.list({
            playlistId,
            part: ['snippet', 'contentDetails'],
            maxResults: 50,
            pageToken: nextPageToken,
        });

        for (const item of res.data.items ?? []) {
            const videoId = item.contentDetails?.videoId ?? null;
            if (!videoId) continue; // skip deleted/private placeholders

            items.push({
                videoId,
                title: item.snippet?.title ?? null,
                description: item.snippet?.description ?? null,
            });
        }

        nextPageToken = res.data.nextPageToken ?? undefined;
        if (nextPageToken) {
            console.log(`  Fetched ${items.length} items so far, getting next page…`);
        }
    } while (nextPageToken);

    console.log(`  → ${items.length} videos found`);

    // --- Step 2: fetch statistics in batches of 50 ---
    console.log('  Fetching statistics…');
    const statsMap = new Map();

    for (let i = 0; i < items.length; i += 50) {
        const batch = items.slice(i, i + 50).map((item) => item.videoId);

        const res = await youtube.videos.list({
            part: ['statistics'],
            id: batch,
        });

        for (const video of res.data.items ?? []) {
            statsMap.set(video.id, {
                views: video.statistics?.viewCount != null ? Number(video.statistics.viewCount) : null,
                likes: video.statistics?.likeCount != null ? Number(video.statistics.likeCount) : null,
                comment_count: video.statistics?.commentCount != null ? Number(video.statistics.commentCount) : null,
            });
        }
    }

    // --- Step 3: assemble episodes ---
    return items.map((item) => {
        const stats = statsMap.get(item.videoId) ?? null;
        return {
            episode_number: getEpisodeNumber(item.title, item.description),
            title: item.title,
            description: item.description,
            url: `https://www.youtube.com/watch?v=${item.videoId}`,
            platform: 'youtube',
            external_id: item.videoId,
            views: stats?.views ?? null,
            likes: stats?.likes ?? null,
            comment_count: stats?.comment_count ?? null,
        };
    });
}

async function main() {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
        printHelp();
        return;
    }

    if (args.playlistIds.length === 0) {
        console.error('Error: at least one --playlist <ID> is required.\n');
        printHelp();
        process.exit(1);
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
        console.error('Error: YOUTUBE_API_KEY environment variable is not set.');
        process.exit(1);
    }

    console.log(args)

    const youtube = google.youtube({ version: 'v3', auth: apiKey });

    const allEpisodes = [];

    for (const playlistId of args.playlistIds) {
        const episodes = await scrapePlaylist(playlistId, youtube);
        allEpisodes.push(...episodes);
    }

    // Sort: episodes with a number first (ascending), nulls at the end
    allEpisodes.sort((a, b) => {
        const an = a.episode_number ?? Number.POSITIVE_INFINITY;
        const bn = b.episode_number ?? Number.POSITIVE_INFINITY;
        return an - bn;
    });

    const output = `${JSON.stringify(allEpisodes, null, 2)}\n`;
    await writeFile(args.output, output, 'utf8');

    console.log(`\nWrote ${allEpisodes.length} episodes to ${args.output}`);
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
