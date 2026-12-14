/**
 * The Start-here stage you picked (0 to 10K, 10K to 100K, 100K+), kept only
 * in this browser so the home page, /start/ and guide pages agree. Never sent
 * anywhere (see about/privacy.md).
 */
const KEY = 'sc-stage';

export function getStage(): string | null {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
}

export function setStage(id: string) {
	try {
		localStorage.setItem(KEY, id);
	} catch {}
}
