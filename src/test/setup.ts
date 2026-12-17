import '@testing-library/svelte/vitest';

// jsdom has no layout, so no ResizeObserver; bind:clientWidth needs one to exist.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
};
