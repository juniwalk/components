const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment, dispatch } = require('./helpers');

test('applies the stored theme and attaches controls to updated snippets', (t) => {
	const html = `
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
	let systemIsDark = false;
	let mediaQueryChange;
	const themeEvents = [];
	const { window, naja, extensions } = createNajaEnvironment(t, 'naja.js/ThemeExtension.js', html, (window) => {
		window.matchMedia = () => ({
			get matches() { return systemIsDark; },
			addEventListener: (type, listener) => {
				assert.equal(type, 'change');
				mediaQueryChange = listener;
			},
		});
		window.localStorage.setItem('theme', 'dark');
		window.document.addEventListener('switch.bs.theme', (event) => themeEvents.push(event.detail.theme));
	});

	assert.equal(extensions.length, 1);
	assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), 'dark');
	assert.equal(window.document.querySelector('.g-recaptcha').getAttribute('data-theme'), 'dark');
	assert.equal(window.document.querySelector('[data-bs-theme-value="dark"]').classList.contains('active'), true);

	const snippet = window.document.createElement('div');
	snippet.innerHTML = `
		<button data-bs-theme-value="light" data-bs-theme-icon="fa-sun">
			<i class="fa-check d-none"></i>
		</button>
		<div class="g-recaptcha"></div>
	`;
	dispatch(window, naja.snippetHandler, 'afterUpdate', { snippet });
	assert.equal(snippet.querySelector('.g-recaptcha').getAttribute('data-theme'), 'dark');

	systemIsDark = true;
	window.document.querySelector('[data-bs-theme-value="light"]').click();

	assert.equal(window.localStorage.getItem('theme'), 'light');
	assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), 'light');
	assert.equal(window.document.activeElement, window.document.querySelector('#bs-theme'));
	window.document.querySelector('[data-bs-theme-value="auto"]').click();
	assert.equal(window.localStorage.getItem('theme'), 'auto');
	assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), 'dark');

	systemIsDark = false;
	mediaQueryChange();
	assert.equal(window.document.documentElement.getAttribute('data-bs-theme'), 'light');
	assert.deepEqual(themeEvents, ['dark', 'light', 'dark', 'light']);
});
