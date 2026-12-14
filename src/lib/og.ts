/**
 * Renders branded 1200x630 link-preview images at build time with Satori (JSX-like
 * tree to SVG) and resvg (SVG to PNG). Nothing here ships to the browser.
 */
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import seal from '../assets/logo.svg?raw';
import { sealOutlineSvg } from './seal-shape';

const font = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', pkg, 'files', file));

let fonts: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;
const loadFonts = () =>
	(fonts ??= Promise.all([
		font('syne', 'syne-latin-700-normal.woff'),
		font('syne', 'syne-latin-800-normal.woff'),
		font('geist-sans', 'geist-sans-latin-400-normal.woff'),
		font('geist-sans', 'geist-sans-latin-600-normal.woff'),
	]).then(([s7, s8, g4, g6]) => [
		{ name: 'Syne', data: s7, weight: 700, style: 'normal' },
		{ name: 'Syne', data: s8, weight: 800, style: 'normal' },
		{ name: 'Geist', data: g4, weight: 400, style: 'normal' },
		{ name: 'Geist', data: g6, weight: 600, style: 'normal' },
	]));

const sealSrc = `data:image/svg+xml;base64,${Buffer.from(seal).toString('base64')}`;

// Tiny hyperscript so this file needs no JSX setup.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
	type,
	props: { style: { display: 'flex', ...style }, children: children.length === 1 ? children[0] : children },
});

/**
 * Biggest title size that fits in three lines of the 860px column. Syne 800 is wide:
 * about 0.9em per character on average, so wrap words against that estimate.
 */
const TITLE_SIZES = [100, 88, 76, 66, 58, 52];
function fitTitle(t: string, width = 860): number {
	const words = t.split(/\s+/);
	for (const size of TITLE_SIZES) {
		const perLine = width / (size * 0.9);
		let lines = 1;
		let len = 0;
		let fits = true;
		for (const w of words) {
			if (w.length > perLine) fits = false;
			const next = len ? len + 1 + w.length : w.length;
			if (next > perLine) {
				lines++;
				len = w.length;
			} else len = next;
		}
		if (fits && lines <= 3) return size;
	}
	return TITLE_SIZES[TITLE_SIZES.length - 1];
}

const clamp = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export interface OgInput {
	title: string;
	description?: string;
	kicker?: string;
	accent: string;
	/** Up to three short facts shown along the bottom, like "3 moves" or "Checked Nov 2026". */
	meta?: string[];
}

const toPng = async (tree: Node, width: number, height: number) => {
	const svg = await satori(tree as never, { width, height, fonts: await loadFonts() });
	return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
};

/*
 * The look (matches the calm site, docs/voice-and-design.md): flat warm black, one
 * accent, the seal as the only ornament. A large line-drawn seal sits off the right
 * edge; the animated preview turns it slowly (12 scallops, so a 30° turn loops cleanly).
 */
export const SEAL_SIZE = 600;
export const SEAL_X = 790;
export const SEAL_Y = 150;
const sealDeco = (accent: string) =>
	`data:image/svg+xml;base64,${Buffer.from(sealOutlineSvg(accent, SEAL_SIZE, { stroke: 2.5 })).toString('base64')}`;

/** The decorative seal alone on a transparent square, for the video to rotate. */
export function renderSealLayer(accent: string): Promise<Buffer> {
	return toPng(
		h('div', { width: SEAL_SIZE, height: SEAL_SIZE, opacity: 0.5 }, { type: 'img', props: { src: sealDeco(accent), width: SEAL_SIZE, height: SEAL_SIZE } }),
		SEAL_SIZE,
		SEAL_SIZE,
	);
}

/**
 * The full card (`layer: 'full'`), or just its text and logo on a transparent
 * canvas (`layer: 'fg'`) for the animated preview to turn the seal behind.
 */
export async function renderOg(
	{ title, description, kicker, accent, meta }: OgInput,
	layer: 'full' | 'fg' = 'full',
): Promise<Buffer> {
	const t = clamp(title, 80);
	const titleSize = fitTitle(t);
	const facts = (meta ?? []).filter(Boolean).slice(0, 3);
	const tree = h(
		'div',
		{
			position: 'relative',
			width: 1200,
			height: 630,
			...(layer === 'full' ? { backgroundColor: '#08070a' } : {}),
			color: '#f5f5f4',
			fontFamily: 'Geist',
		},
		layer === 'full'
			? h('div', { position: 'absolute', left: SEAL_X, top: SEAL_Y, width: SEAL_SIZE, height: SEAL_SIZE, opacity: 0.5 }, {
					type: 'img',
					props: { src: sealDeco(accent), width: SEAL_SIZE, height: SEAL_SIZE },
				})
			: h('div', {}),
		h(
			'div',
			{
				position: 'absolute',
				left: 72,
				top: 60,
				// Satori sizes boxes content-box: 1200x630 minus the 72px sides and 60px top/bottom.
				width: 1056,
				height: 510,
				flexDirection: 'column',
				justifyContent: 'space-between',
			},
			// Top: seal + wordmark, section label
			h(
				'div',
				{ width: 1056, alignItems: 'center', justifyContent: 'space-between' },
				h(
					'div',
					{ alignItems: 'center', gap: 16 },
					{ type: 'img', props: { src: sealSrc, width: 56, height: 56 } },
					h('div', { fontFamily: 'Syne', fontWeight: 700, fontSize: 32, letterSpacing: '-0.01em' }, 'Select Creators'),
				),
				kicker ? h('div', { color: accent, fontSize: 28, fontWeight: 600 }, kicker) : h('div', {}),
			),
			// Middle: title + one line on why to read it
			h(
				'div',
				{ flexDirection: 'column', gap: 24, width: 860 },
				h(
					'div',
					{ fontFamily: 'Syne', fontWeight: 800, fontSize: titleSize, lineHeight: 1.04, letterSpacing: '-0.03em' },
					t,
				),
				description
					? h('div', { fontSize: 29, lineHeight: 1.4, color: '#bdbdbc', maxWidth: 760 }, clamp(description, 100))
					: h('div', {}),
			),
			// Bottom: quick facts, address
			h(
				'div',
				{ width: 1056, alignItems: 'center', justifyContent: 'space-between' },
				h(
					'div',
					{ alignItems: 'center', gap: 28, fontSize: 24, color: '#e4e4e3' },
					...(facts.length ? facts : ['Free', 'Sourced', 'Open source']).map((f) =>
						h(
							'div',
							{ alignItems: 'center', gap: 10 },
							h('div', { width: 10, height: 10, borderRadius: 999, backgroundColor: accent }),
							f,
						),
					),
				),
				h('div', { fontSize: 24, color: '#8a8a89' }, 'creators.select'),
			),
		),
	);
	return toPng(tree, 1200, 630);
}
