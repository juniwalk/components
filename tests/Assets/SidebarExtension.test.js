const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment } = require('./helpers');

test('restores and persists state on desktop, but not on mobile', (t) => {
	const { window } = createNajaEnvironment(t, 'naja.js/SidebarExtension.js', `
		<body class="sidebar-persist sidebar-open">
			<button data-lte-toggle="sidebar"></button>
		</body>
	`, (window) => window.localStorage.setItem('lte-sidebar', 'sidebar-collapse'));
	const button = window.document.querySelector('[data-lte-toggle=sidebar]');

	assert.equal(window.document.body.classList.contains('sidebar-collapse'), true);
	assert.equal(button.style.display, 'block');

	button.click();
	assert.equal(window.localStorage.getItem('lte-sidebar'), 'sidebar-open');

	window.localStorage.setItem('lte-sidebar', 'sidebar-collapse');
	window.document.body.classList.remove('sidebar-collapse');
	window.document.body.classList.add('sidebar-open');
	Object.defineProperty(window, 'innerWidth', { configurable: true, value: 600 });
	window.dispatchEvent(new window.Event('resize'));
	assert.equal(window.document.body.classList.contains('sidebar-open'), true);

	Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1200 });
	window.dispatchEvent(new window.Event('resize'));
	assert.equal(window.document.body.classList.contains('sidebar-collapse'), true);
});
