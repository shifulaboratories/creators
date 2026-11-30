/**
 * Browser helpers shared by the community pages (reviews, brand reports, office
 * hours, the weekly email). Turnstile loads only when someone starts a form.
 */
let keyPromise: Promise<string | null> | null = null;
let scriptPromise: Promise<void> | null = null;

export const siteKey = () =>
	(keyPromise ??= fetch('/api/config')
		.then((r) => r.json())
		.then((d) => d.siteKey ?? null)
		.catch(() => null));

/** Renders a Turnstile check into `el` the first time the form is touched. Safe to call often. */
export async function arm(form: HTMLFormElement) {
	const el = form.querySelector<HTMLElement>('[data-ts]');
	if (!el || el.dataset.armed) return;
	el.dataset.armed = '1';
	const key = await siteKey();
	if (!key) return;
	scriptPromise ??= new Promise((res) => {
		const s = document.createElement('script');
		s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
		s.async = true;
		s.onload = () => res();
		document.head.appendChild(s);
	});
	await scriptPromise;
	(window as any).turnstile.render(el, { sitekey: key, theme: 'auto', size: 'flexible' });
}

/** Wires a form: arms Turnstile on first focus, posts JSON from `collect`, shows the result in [data-msg]. */
export function wire(form: HTMLFormElement, url: string, collect: (f: FormData) => Record<string, unknown>, done: string) {
	const msg = form.querySelector<HTMLElement>('[data-msg]')!;
	const btn = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
	form.addEventListener('focusin', () => arm(form), { once: true });
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const f = new FormData(form);
		const body = { ...collect(f), website: f.get('website') || '', token: f.get('cf-turnstile-response') || '' };
		btn.disabled = true;
		msg.className = 'cm-msg';
		msg.textContent = 'Sending…';
		try {
			const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
			const d = await r.json().catch(() => ({}));
			if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
			msg.className = 'cm-msg is-ok';
			msg.textContent = done;
			form.reset();
			(window as any).turnstile?.reset();
			form.dispatchEvent(new CustomEvent('sent'));
		} catch (err) {
			msg.className = 'cm-msg is-err';
			msg.textContent = (err as Error).message;
		} finally {
			btn.disabled = false;
		}
	});
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
