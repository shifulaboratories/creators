/**
 * The 12-scallop seal outline as points on a 0–100 box (same shape as --sc-seal-clip
 * in tokens.css). Used to draw the brand's seal motif in link previews and story cards.
 */
export const SEAL_POINTS: ReadonlyArray<readonly [number, number]> = [
	[50.0, 0.0],
	[54.2, 1.7],
	[57.9, 5.1],
	[61.4, 7.4],
	[65.6, 7.2],
	[70.5, 6.0],
	[75.0, 6.7],
	[77.8, 10.2],
	[79.3, 15.1],
	[81.2, 18.8],
	[84.9, 20.7],
	[89.8, 22.2],
	[93.3, 25.0],
	[94.0, 29.5],
	[92.8, 34.4],
	[92.6, 38.6],
	[94.9, 42.1],
	[98.3, 45.8],
	[100.0, 50.0],
	[98.3, 54.2],
	[94.9, 57.9],
	[92.6, 61.4],
	[92.8, 65.6],
	[94.0, 70.5],
	[93.3, 75.0],
	[89.8, 77.8],
	[84.9, 79.3],
	[81.2, 81.2],
	[79.3, 84.9],
	[77.8, 89.8],
	[75.0, 93.3],
	[70.5, 94.0],
	[65.6, 92.8],
	[61.4, 92.6],
	[57.9, 94.9],
	[54.2, 98.3],
	[50.0, 100.0],
	[45.8, 98.3],
	[42.1, 94.9],
	[38.6, 92.6],
	[34.4, 92.8],
	[29.5, 94.0],
	[25.0, 93.3],
	[22.2, 89.8],
	[20.7, 84.9],
	[18.8, 81.2],
	[15.1, 79.3],
	[10.2, 77.8],
	[6.7, 75.0],
	[6.0, 70.5],
	[7.2, 65.6],
	[7.4, 61.4],
	[5.1, 57.9],
	[1.7, 54.2],
	[0.0, 50.0],
	[1.7, 45.8],
	[5.1, 42.1],
	[7.4, 38.6],
	[7.2, 34.4],
	[6.0, 29.5],
	[6.7, 25.0],
	[10.2, 22.2],
	[15.1, 20.7],
	[18.8, 18.8],
	[20.7, 15.1],
	[22.2, 10.2],
	[25.0, 6.7],
	[29.5, 6.0],
	[34.4, 7.2],
	[38.6, 7.4],
	[42.1, 5.1],
	[45.8, 1.7],
];

/** SVG path data for the seal on a 0–100 box. */
export const SEAL_PATH = 'M' + SEAL_POINTS.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';

/**
 * A line-drawn seal: the scalloped edge plus a quieter inner ring, as an SVG string.
 * `size` is the rendered width and height in px; stroke widths are in those px.
 */
export function sealOutlineSvg(color: string, size: number, opts: { stroke?: number; inner?: boolean; check?: boolean } = {}): string {
	const k = 100 / size;
	const sw = (opts.stroke ?? 2) * k;
	const inner = opts.inner === false ? '' : `<circle cx="50" cy="50" r="33" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="${sw * 0.75}"/>`;
	const check = opts.check
		? `<path d="M36 51 L46 61 L65 40" fill="none" stroke="${color}" stroke-width="${sw * 2.2}" stroke-linecap="round" stroke-linejoin="round"/>`
		: '';
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-2 -2 104 104"><path d="${SEAL_PATH}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"/>${inner}${check}</svg>`;
}
