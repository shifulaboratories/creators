/**
 * Animated link previews: a 4-second looping MP4 per page, built at deploy.
 * iMessage autoplays a downloadable og:video inline; Discord shows it as an
 * inline player with the static PNG as its first frame. Everyone else keeps the PNG.
 *
 * Satori renders two still layers once (the line-drawn seal and the text/logo),
 * and ffmpeg moves them: the text rises in and the seal turns slowly behind it.
 * Discord and iMessage show the static PNG until it plays.
 *
 * ffmpeg comes from the ffmpeg-static package (or the system PATH). If neither
 * exists the build still passes: pages simply skip the video tags.
 */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { SEAL_X, SEAL_Y, renderOg, renderSealLayer, type OgInput } from './og';

const run = promisify(execFile);

function findFfmpeg(): string | undefined {
	const bundled = join(process.cwd(), 'node_modules/ffmpeg-static/ffmpeg');
	if (existsSync(bundled)) return bundled;
	for (const dir of (process.env.PATH ?? '').split(':')) {
		const p = join(dir, 'ffmpeg');
		if (dir && existsSync(p)) return p;
	}
}

export const FFMPEG = findFfmpeg();
/** True when this build can make videos; route middleware only adds og:video then. */
export const HAS_VIDEO = Boolean(FFMPEG) && process.env.OG_VIDEO !== '0';

const SECONDS = 4;
const FPS = 20;

// The seal layer depends only on the accent color, so render each once per build.
const sealCache = new Map<string, Promise<Buffer>>();
const sealFor = (accent: string) => {
	if (!sealCache.has(accent)) sealCache.set(accent, renderSealLayer(accent));
	return sealCache.get(accent)!;
};

// Bump when the animation changes, so cached videos are rebuilt.
const VERSION = 6;
const CACHE = join(process.cwd(), 'node_modules/.cache/og-video');

/** Cached by content: unchanged pages reuse last build's video when the cache survives. */
export async function renderOgVideo(input: OgInput): Promise<Buffer> {
	const key = createHash('sha1').update(JSON.stringify([VERSION, input])).digest('hex');
	const cached = join(CACHE, `${key}.mp4`);
	if (existsSync(cached)) return readFile(cached);
	const mp4 = await encode(input);
	await mkdir(CACHE, { recursive: true });
	await writeFile(cached, mp4);
	return mp4;
}

async function encode(input: OgInput): Promise<Buffer> {
	if (!FFMPEG) throw new Error('ffmpeg not found');
	const dir = await mkdtemp(join(tmpdir(), 'og-'));
	try {
		const [sealPng, fg] = await Promise.all([sealFor(input.accent), renderOg(input, 'fg')]);
		await Promise.all([writeFile(join(dir, 'seal.png'), sealPng), writeFile(join(dir, 'fg.png'), fg)]);
		// Each still is decoded once and repeated in the filter graph (cheaper than -loop 1).
		const still = (f: string) => ['-i', join(dir, f)];
		const hold = (i: number, label: string) => `[${i}]loop=loop=-1:size=1:start=0,setpts=N/(${FPS}*TB)[${label}];`;
		// The seal has 12 scallops, so one 30° turn per loop repeats seamlessly.
		const turn = `PI/6*t/${SECONDS}`;
		// Text rises 24px and fades in over the first 0.6s (ease-out), then holds.
		const fgY = `24*pow(max(0,1-t/0.6),3)`;
		const out = join(dir, 'out.mp4');
		await run(
			FFMPEG,
			[
				'-y',
				'-loglevel',
				'error',
				'-f',
				'lavfi',
				'-i',
				`color=c=0x08070a:s=1200x630:r=${FPS}:d=${SECONDS}`,
				...still('seal.png'),
				...still('fg.png'),
				'-filter_complex',
				hold(1, 's') +
					hold(2, 'f') +
					`[s]format=rgba,rotate=a='${turn}':c=none:ow=iw:oh=ih[r];` +
					`[0][r]overlay=x=${SEAL_X}:y=${SEAL_Y}:shortest=1[b];` +
					`[f]format=rgba,fade=t=in:st=0:d=0.5:alpha=1[t];` +
					`[b][t]overlay=x=0:y='${fgY}':eval=frame:shortest=1,format=yuv420p`,
				'-t',
				String(SECONDS),
				'-c:v',
				'libx264',
				'-profile:v',
				'high',
				'-crf',
				'27',
				'-preset',
				'veryfast',
				'-movflags',
				'+faststart',
				'-an',
				out,
			],
			{ maxBuffer: 1 << 20 },
		);
		return await readFile(out);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
}
