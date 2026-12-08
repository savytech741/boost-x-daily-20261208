// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty (program/v1, Node 22,
// standard library only). The entry itself is the X posts: up to 4 posts of your own on X, each a
// quote of, or a direct reply to, a different one of make.fun's newest posts on x.com/makefunai,
// each carrying make.fun or @makefunai and your play code, with a like on each make.fun post
// answered. This program only hands in their addresses: it copies POSTS.json from the repository
// root to /output/POSTS.json and exits 0. The house reads POSTS.json from the repository and the
// posts themselves from X; nothing this program writes is scored.
//
// Run it outside the grader's container with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It must finish with exit code 0 and write the same bytes on every run.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
  // Fail loudly on a malformed POSTS.json instead of handing the house a broken list.
  const posts = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POSTS.json'), 'utf8'));
  if (!Array.isArray(posts.posts)) throw new Error('POSTS.json has no "posts" list');
  if (posts.posts.length > 4) throw new Error('POSTS.json names more than 4 posts');
  for (const url of posts.posts) {
    if (typeof url !== 'string' || url.trim() === '') {
      throw new Error('POSTS.json has an empty post address');
    }
  }
  if (posts.pool_posts !== undefined && !Array.isArray(posts.pool_posts)) {
    throw new Error('POSTS.json "pool_posts" must be a list when present');
  }
  console.log(`Copied POSTS.json (${posts.posts.length} post address(es)) to ${OUTPUT_DIR}`);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
