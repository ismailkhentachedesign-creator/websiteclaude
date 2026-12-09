/**
 * Open Graph images, generated at build time (1200×630 JPEG).
 *   /og/default.jpg      — the wordmark (with its red square) on the brand black, for non-project pages
 *   /og/<project>.jpg    — the project's cover, cropped to 1.91:1
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getWork, slugOf } from '@/lib/work';

const W = 1200;
const H = 630;

export const getStaticPaths = (async () => {
  const work = await getWork('en');
  return [
    { params: { slug: 'default' }, props: { cover: null } },
    ...work.map((e) => ({ params: { slug: slugOf(e) }, props: { cover: e.data.cover } })),
  ];
}) satisfies GetStaticPaths;

/** Astro image metadata -> file path on disk (dev: /@fs/…, build: fsPath). */
function coverPath(cover: { src: string; fsPath?: string }): string {
  if (cover.fsPath) return cover.fsPath;
  const url = new URL(cover.src, 'http://x');
  const fs = url.pathname.startsWith('/@fs/') ? url.pathname.slice(4) : url.pathname;
  return decodeURIComponent(fs).replace(/^\/([A-Za-z]:)/, '$1');
}

async function defaultImage(): Promise<Buffer> {
  const logoPath = fileURLToPath(new URL('../../../public/logo/logo-light.svg', import.meta.url));
  const logo = await sharp(await readFile(logoPath)).resize({ width: 720 }).png().toBuffer();
  const meta = await sharp(logo).metadata();
  // Hairline rules, as in the portfolio (the red square is part of the wordmark)
  const deco = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
       <rect x="80" y="80" width="${W - 160}" height="1" fill="#262626"/>
       <rect x="80" y="${H - 81}" width="${W - 160}" height="1" fill="#262626"/>
     </svg>`,
  );
  return sharp({ create: { width: W, height: H, channels: 3, background: '#0A0A0A' } })
    .composite([
      { input: deco, left: 0, top: 0 },
      { input: logo, left: Math.round((W - (meta.width ?? 720)) / 2), top: Math.round((H - (meta.height ?? 160)) / 2) },
    ])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

export const GET: APIRoute = async ({ props }) => {
  const cover = props.cover as { src: string; fsPath?: string } | null;
  const body = cover
    ? await sharp(coverPath(cover)).resize(W, H, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
    : await defaultImage();
  return new Response(new Uint8Array(body), { headers: { 'Content-Type': 'image/jpeg' } });
};
