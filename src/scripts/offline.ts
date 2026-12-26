/**
 * Saved guides open without a connection. The service worker (public/sw.js) is
 * registered the first time a guide is saved, keeps copies of saved guides only,
 * and is removed when nothing is saved. See about/privacy.md.
 */
import { read, onChange } from './library';

const STAMP = 'sc-offline';
const DAY = 864e5;

async function sync() {
	const paths = Object.keys(read().saved).sort().map((id) => `/${id}/`);
	const existing = await navigator.serviceWorker.getRegistration('/');
	if (!paths.length) {
		if (!existing) return;
		existing.active?.postMessage({ type: 'forget' });
		await existing.unregister();
		localStorage.removeItem(STAMP);
		return;
	}
	const list = paths.join(' ');
	let last: { list?: string; at?: number } = {};
	try {
		last = JSON.parse(localStorage.getItem(STAMP) || '{}');
	} catch {}
	// Refresh the copies when the list changes, else once a day.
	if (existing && last.list === list && Date.now() - (last.at ?? 0) < DAY) return;
	await navigator.serviceWorker.register('/sw.js');
	const ready = await navigator.serviceWorker.ready;
	ready.active?.postMessage({ type: 'keep', paths });
	localStorage.setItem(STAMP, JSON.stringify({ list, at: Date.now() }));
}

let on = false;
export function keepSavedOffline() {
	if (on || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
	on = true;
	const run = () => void sync().catch(() => {});
	onChange(run);
	// Never in the way of the page itself.
	const later = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 5000 }) : setTimeout(run, 2000));
	if (document.readyState === 'complete') later();
	else addEventListener('load', later, { once: true });
}
