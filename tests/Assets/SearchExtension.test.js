const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment, dispatch } = require('./helpers');

test('toggles visibility and keeps the input value', (t) => {
	const { window, naja } = createNajaEnvironment(t, 'naja.js/SearchExtension.js', `
		<button data-lte-toggle="search"></button>
		<form data-lte-search style="display:none"><input class="form-control" value="query"></form>
	`, (window) => {
		window.HTMLElement.prototype.getClientRects = function () {
			return this.style.display === 'none' ? [] : [{}];
		};
		window.HTMLElement.prototype.animate = function (frames, duration) {
			const animation = new window.EventTarget();
			animation.cancel = () => {};
			animation.finish = () => animation.dispatchEvent(new window.Event('finish'));
			animation.frames = frames;
			animation.duration = duration;
			this.lastAnimation = animation;
			return animation;
		};
	});
	const button = window.document.querySelector('[data-lte-toggle=search]');
	const form = window.document.querySelector('[data-lte-search]');
	const input = form.querySelector('input');

	button.click();

	assert.equal(form.style.display, '');
	assert.equal(window.document.activeElement, input);
	assert.equal(input.value, 'query');
	assert.equal(form.lastAnimation.duration, 300);
	form.lastAnimation.finish();

	const snippet = window.document.createElement('div');
	snippet.innerHTML = '<button data-lte-toggle="search"></button>';
	dispatch(window, naja.snippetHandler, 'afterUpdate', { snippet });
	snippet.querySelector('button').click();
	form.lastAnimation.finish();

	assert.equal(form.style.display, 'none');
});
