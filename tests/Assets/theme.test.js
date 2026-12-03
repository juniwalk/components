const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { JSDOM } = require('jsdom');

const controls = `
	<div id="bs-theme" tabindex="-1"><i class="theme-icon-active"></i></div>
	<button data-bs-theme-value="light" data-bs-theme-icon="fa-sun">
		<i class="fa-check d-none"></i>
	</button>
	<button data-bs-theme-value="dark" data-bs-theme-icon="fa-moon">
		<i class="fa-check d-none"></i>
	</button>
	<button data-bs-theme-value="auto" data-bs-theme-icon="fa-circle-half-stroke">
		<i class="fa-check d-none"></i>
	</button>
	<div class="g-recaptcha"></div>
`;

function createThemeEnvironment(t, html, storedTheme, systemIsDark) {
	const dom = new JSDOM(html, {
		url: 'http://localhost/',
		runScripts: 'outside-only',
		pretendToBeVisual: true,
	});
	const { window } = dom;
	const events = [];
	let mediaQueryChange;
	const mediaQuery = {
		matches: systemIsDark,
		addEventListener(type, listener) {
			assert.equal(type, 'change');
			mediaQueryChange = listener;
		},
	};
	window.matchMedia = (query) => {
		assert.equal(query, '(prefers-color-scheme: dark)');
		return mediaQuery;
	};
	if (storedTheme !== null) {
		window.localStorage.setItem('theme', storedTheme);
	}
	window.document.addEventListener('switch.bs.theme', (event) => events.push(event));
	const loaded = new Promise((resolve) => window.addEventListener('DOMContentLoaded', resolve, { once: true }));
	t.after(() => window.close());
	window.eval(readFileSync(join(__dirname, '..', '..', 'assets', 'theme.js'), 'utf8'));

	return { window, events, mediaQuery, loaded, changeSystemTheme: () => mediaQueryChange() };
}

test('applies the stored theme and updates controls when a theme is selected', async (t) => {
	const { window, events, mediaQuery, loaded, changeSystemTheme } =
		createThemeEnvironment(t, controls, 'dark', false);
	const { document } = window;

	assert.equal(document.documentElement.getAttribute('data-bs-theme'), 'dark');
	assert.equal(events.length, 1);
	assert.equal(events[0].detail.theme, 'dark');
	assert.ok(events[0].detail.time instanceof window.Date);
	assert.equal(events[0].bubbles, true);
	assert.equal(events[0].cancelable, true);

	await loaded;
	const dark = document.querySelector('[data-bs-theme-value="dark"]');
	const light = document.querySelector('[data-bs-theme-value="light"]');
	const activeIcon = document.querySelector('.theme-icon-active');
	assert.equal(document.querySelector('.g-recaptcha').getAttribute('data-theme'), 'dark');
	assert.equal(dark.classList.contains('active'), true);
	assert.equal(dark.querySelector('.fa-check').classList.contains('d-none'), false);
	assert.equal(activeIcon.classList.contains('fa-moon'), true);

	light.click();
	assert.equal(window.localStorage.getItem('theme'), 'light');
	assert.equal(document.documentElement.getAttribute('data-bs-theme'), 'light');
	assert.equal(light.classList.contains('active'), true);
	assert.equal(light.querySelector('.fa-check').classList.contains('d-none'), false);
	assert.equal(dark.classList.contains('active'), false);
	assert.equal(dark.querySelector('.fa-check').classList.contains('d-none'), true);
	assert.equal(activeIcon.classList.contains('fa-sun'), true);
	assert.equal(activeIcon.classList.contains('fa-moon'), false);
	assert.equal(document.activeElement, document.querySelector('#bs-theme'));

	mediaQuery.matches = true;
	changeSystemTheme();
	assert.equal(document.documentElement.getAttribute('data-bs-theme'), 'light');
	document.querySelector('[data-bs-theme-value="auto"]').click();
	assert.equal(window.localStorage.getItem('theme'), 'auto');
	assert.equal(document.documentElement.getAttribute('data-bs-theme'), 'dark');

	mediaQuery.matches = false;
	changeSystemTheme();
	assert.equal(document.documentElement.getAttribute('data-bs-theme'), 'light');
	assert.deepEqual(events.map((event) => event.detail.theme), ['dark', 'light', 'light', 'dark', 'light']);
});

for (const systemIsDark of [false, true]) {
	test(`defaults to auto with a ${systemIsDark ? 'dark' : 'light'} system theme`, async (t) => {
		const { window, loaded } = createThemeEnvironment(t, controls, null, systemIsDark);
		const expected = systemIsDark ? 'dark' : 'light';
		assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), expected);

		await loaded;
		assert.equal(window.localStorage.getItem('theme'), null);
		assert.equal(window.document.querySelector('.g-recaptcha').getAttribute('data-theme'), expected);
		assert.equal(window.document.querySelector('[data-bs-theme-value="auto"]').classList.contains('active'), true);
		assert.equal(window.document.querySelector('.theme-icon-active').classList.contains('fa-circle-half-stroke'), true);
	});
}

test('initializes without a theme switcher', async (t) => {
	const { window, loaded, mediaQuery, changeSystemTheme } =
		createThemeEnvironment(t, '<div class="g-recaptcha"></div>', null, true);

	await loaded;
	assert.equal(window.document.querySelector('.g-recaptcha').getAttribute('data-theme'), 'dark');
	mediaQuery.matches = false;
	changeSystemTheme();
	assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), 'light');
});
