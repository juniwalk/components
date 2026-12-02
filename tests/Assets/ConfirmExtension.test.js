const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment } = require('./helpers');

test('prevents actions when confirmation is declined', (t) => {
	const { window, naja } = createNajaEnvironment(t, 'naja.js/ConfirmExtension.js', `
		<a id="link" data-confirm="Continue?">Continue</a>
		<button id="ajax" class="ajax" data-confirm="Continue?">Continue</button>
	`);
	window.confirm = (question) => {
		assert.equal(question, 'Continue?');
		return false;
	};

	const linkEvent = new window.MouseEvent('click', { bubbles: true, cancelable: true });
	window.document.querySelector('#link').dispatchEvent(linkEvent);
	const ajaxEvent = new window.CustomEvent('interaction', {
		detail: { element: window.document.querySelector('#ajax') },
		cancelable: true,
	});
	naja.uiHandler.dispatchEvent(ajaxEvent);

	assert.equal(linkEvent.defaultPrevented, true);
	assert.equal(ajaxEvent.defaultPrevented, true);
});
