const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const assetsPath = join(__dirname, '..', '..', 'assets');

function createNajaEnvironment(t, asset, html = '', prepare = () => {}) {
	const dom = new JSDOM(html, {
		url: 'http://localhost/',
		runScripts: 'outside-only',
		pretendToBeVisual: true,
	});
	const { window } = dom;
	const extensions = [];
	const naja = new window.EventTarget();
	naja.snippetHandler = new window.EventTarget();
	naja.uiHandler = new window.EventTarget();
	naja.registerExtension = function (extension) {
		extensions.push(extension);
		extension.initialize(this);
	};

	t.after(() => window.close());
	prepare(window);
	window.naja = naja;
	window.eval(readFileSync(join(assetsPath, asset), 'utf8'));

	return { dom, window, naja, extensions };
}

function dispatch(window, target, type, detail) {
	target.dispatchEvent(new window.CustomEvent(type, { detail }));
}

module.exports = { createNajaEnvironment, dispatch };
