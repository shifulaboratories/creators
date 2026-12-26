/**
 * Bottom sheets: a <dialog class="sc-sheet"> that slides up on phones and sits
 * centered on larger screens. Open with any element carrying
 * data-sheet-open="<dialog id>"; close with Escape, a tap on the backdrop, a
 * [data-sheet-close] button, or by dragging the sheet down.
 */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function closeSheet(d: HTMLDialogElement): Promise<void> {
	if (!d.open) return Promise.resolve();
	if (reduced()) {
		d.close();
		return Promise.resolve();
	}
	d.classList.add('is-closing');
	return new Promise((done) => {
		const finish = () => {
			d.classList.remove('is-closing');
			d.style.removeProperty('--drag');
			d.style.removeProperty('--out');
			d.style.removeProperty('--out-ease');
			d.close();
			done();
		};
		d.addEventListener('animationend', finish, { once: true });
		setTimeout(finish, 400); // in case the animation never runs
	});
}

export function openSheet(d: HTMLDialogElement) {
	if (d.open) return;
	d.style.removeProperty('--drag');
	d.showModal();
}

function wireDrag(d: HTMLDialogElement) {
	let startY = 0;
	let last = { y: 0, t: 0 };
	let v = 0; // px per ms, over the last few moves
	let dy = 0;
	let dragging = false;
	d.addEventListener(
		'touchstart',
		(e) => {
			// Only drag from the top of the sheet, or anywhere when it isn't scrolled.
			const t = e.target as HTMLElement;
			if (t.closest('a, button, input') && !t.closest('[data-sheet-grab]')) return;
			if (d.scrollTop > 0) return;
			startY = e.touches[0].clientY;
			last = { y: startY, t: performance.now() };
			v = 0;
			dy = 0;
			dragging = true;
			d.classList.add('is-dragging');
		},
		{ passive: true },
	);
	d.addEventListener(
		'touchmove',
		(e) => {
			if (!dragging) return;
			const y = e.touches[0].clientY;
			const now = performance.now();
			if (now > last.t) v = v * 0.4 + ((y - last.y) / (now - last.t)) * 0.6;
			last = { y, t: now };
			dy = Math.max(0, y - startY);
			d.style.setProperty('--drag', `${dy}px`);
		},
		{ passive: true },
	);
	const end = () => {
		if (!dragging) return;
		dragging = false;
		d.classList.remove('is-dragging');
		// Held still before letting go: no speed left.
		if (performance.now() - last.t > 80) v = 0;
		// A flick down closes, a flick back up keeps it, whatever the distance.
		if ((dy > 90 && v > -0.2) || (dy > 16 && v > 0.45)) {
			// Leave at the speed it was moving, within reason.
			const left = d.offsetHeight - dy;
			d.style.setProperty('--out', `${Math.round(Math.max(110, Math.min(260, left / Math.max(v, 1.2))))}ms`);
			d.style.setProperty('--out-ease', 'linear');
			closeSheet(d);
		} else d.style.removeProperty('--drag');
	};
	d.addEventListener('touchend', end);
	d.addEventListener('touchcancel', end);
}

let wired = false;
export function initSheets() {
	if (wired) return;
	wired = true;
	document.addEventListener('click', (e) => {
		const t = e.target as HTMLElement;
		const opener = t.closest<HTMLElement>('[data-sheet-open]');
		if (opener) {
			const d = document.getElementById(opener.dataset.sheetOpen!) as HTMLDialogElement | null;
			if (d) {
				e.preventDefault();
				openSheet(d);
			}
			return;
		}
		const d = t.closest<HTMLDialogElement>('dialog.sc-sheet');
		if (!d) return;
		// A click on the dialog itself (not its contents) is a click on the backdrop.
		if (t === d || t.closest('[data-sheet-close]')) closeSheet(d);
	});
	for (const d of document.querySelectorAll<HTMLDialogElement>('dialog.sc-sheet')) {
		d.addEventListener('cancel', (e) => {
			e.preventDefault();
			closeSheet(d);
		});
		wireDrag(d);
	}
}
