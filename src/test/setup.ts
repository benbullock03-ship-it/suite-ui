import '@testing-library/svelte/vitest';

// jsdom has no layout, so no ResizeObserver; bind:clientWidth needs one to exist.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
};

// jsdom has no matchMedia; tests run at desktop width with motion allowed.
window.matchMedia ??= (query: string) =>
	({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
