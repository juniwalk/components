const assert = require('node:assert/strict');
const test = require('node:test');
const { createNajaEnvironment, dispatch } = require('./helpers');

test('copies the configured value or falls back to button text', (t) => {
	const { window, naja } = createNajaEnvironment(t, 'naja.js/CopyExtension.js', `
		<button id="configured" data-copy="  copied value  ">ignored</button>
		<button id="fallback" data-copy="   ">  button text  </button>
	`);
	Object.defineProperty(window.document.querySelector('#fallback'), 'innerText', {
		get: () => '  button text  ',
	});
	const copied = [];
	window.document.execCommand = (command) => {
		assert.equal(command, 'copy');
		copied.push(window.document.querySelector('textarea').value);
		return true;
	};

	window.document.querySelector('#configured').click();

	const snippet = window.document.createElement('div');
	snippet.innerHTML = '<button data-copy=" from snippet ">copy</button>';
	dispatch(window, naja.snippetHandler, 'afterUpdate', { snippet });
	snippet.querySelector('button').click();
	window.document.querySelector('#fallback').click();

	assert.deepEqual(copied, ['copied value', 'from snippet', 'button text']);
	assert.equal(window.document.querySelector('textarea'), null);
});
