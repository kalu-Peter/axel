// Fetches the latest uploads from the YouTube channel's public RSS feed
// and writes them to videos.json, which index.html reads.
// Run: node scripts/update-videos.mjs   (Node 18+, no dependencies)

import { writeFileSync } from 'node:fs';

const CHANNEL_ID = 'UCeTYAuRXxNb8ZCJQbEZc2_g'; // @dianimitaxel
const COUNT = 3;

const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
if (!res.ok) throw new Error(`Feed request failed: ${res.status}`);
const xml = await res.text();

const decode = s => s
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

const pick = (entry, tag) => {
    const m = entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
    return m ? decode(m[1].trim()) : '';
};

const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, entry]) => ({
        id: pick(entry, 'yt:videoId'),
        title: pick(entry, 'title'),
        published: pick(entry, 'published'),
    }))
    .filter(v => v.id)
    .slice(0, COUNT);

if (!videos.length) throw new Error('No videos found in feed');

writeFileSync(new URL('../videos.json', import.meta.url), JSON.stringify(videos, null, 2) + '\n');
console.log(videos.map(v => `${v.id}  ${v.title}`).join('\n'));
