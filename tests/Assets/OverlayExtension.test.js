const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment, dispatch } = require('./helpers');

test('shows the overlay for actions and hides it on completion', async (t) => {
	const { window, naja } = createNajaEnvironment(t, 'naja.js/OverlayExtension.js', `
		<div class="wrapper">
			<div class="overlay" style="display:none"></div>
			<button data-overlay><span data-spin><i></i></span>Submit</button>
		</div>
		<div class="tooltip show"></div>
	`, (window) => {
		let timestamp = 0;
		window.requestAnimationFrame = (callback) => {
			callback(timestamp += 250);
		};
	});
	const button = window.document.querySelector('[data-overlay]');
	const overlay = window.document.querySelector('.overlay');
	const icon = button.querySelector('i');

	button.click();
	await new Promise((resolve) => window.setTimeout(resolve, 0));

	assert.equal(window.document.querySelector('.tooltip'), null);
	assert.equal(icon.classList.contains('fa-spin'), true);
	assert.equal(overlay.style.display, '');
	assert.equal(overlay.style.opacity, '1');

	dispatch(window, naja, 'complete', {});

	assert.equal(icon.classList.contains('fa-spin'), false);
	assert.equal(overlay.style.display, 'none');
	assert.equal(overlay.style.opacity, '0');
});

test('downloads fetched files using the response filename', async (t) => {
	const { window } = createNajaEnvironment(t, 'naja.js/OverlayExtension.js', `
		<div class="wrapper">
			<div class="overlay" style="display:none"></div>
			<a href="/report" data-download-fetch data-overlay>
				<span data-spin><i></i></span>Download
			</a>
		</div>
	`, (window) => {
		let timestamp = 0;
		window.requestAnimationFrame = (callback) => {
			callback(timestamp += 250);
		};
	});
	const downloads = [];
	const revokedUrls = [];
	window.fetch = async () => ({
		ok: true,
		blob: async () => new window.Blob(['report']),
		headers: { get: () => "attachment; filename*=UTF-8''annual%20report.pdf" },
	});
	window.URL.createObjectURL = () => 'blob:report';
	window.URL.revokeObjectURL = (url) => revokedUrls.push(url);
	window.HTMLAnchorElement.prototype.click = function () {
		downloads.push({ href: this.href, filename: this.download });
	};

	window.document.querySelector('[data-download-fetch]').dispatchEvent(
		new window.MouseEvent('click', { bubbles: true, cancelable: true })
	);
	await new Promise((resolve) => window.setTimeout(resolve, 0));

	assert.deepEqual(downloads, [{ href: 'blob:report', filename: 'annual report.pdf' }]);
	assert.deepEqual(revokedUrls, ['blob:report']);
	assert.equal(window.document.querySelector('.overlay').style.display, 'none');
});
