/**
 * Step diagrams (.sc-steps) play in order the first time they scroll into view:
 * each number lights up, then the line runs to the next one. It explains the
 * order, so it's allowed on a guide (docs/voice-and-design.md). Diagrams already
 * on screen stay still, and nothing is hidden without JavaScript.
 */
export function playSteps() {
	if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (!e.isIntersecting) continue;
				io.unobserve(e.target);
				e.target.classList.add('is-playing');
			}
		},
		{ rootMargin: '0px 0px -25% 0px' },
	);
	for (const el of document.querySelectorAll<HTMLElement>('.sc-steps')) {
		if (el.getBoundingClientRect().top < innerHeight) continue;
		[...el.children].forEach((li, i) => (li as HTMLElement).style.setProperty('--i', String(i)));
		el.classList.add('will-play');
		io.observe(el);
	}
}
