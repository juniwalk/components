/*!
 * Color mode toggler for Bootstrap's docs (https://getbootstrap.com/)
 * Copyright 2011-2025 The Bootstrap Authors
 * Licensed under the Creative Commons Attribution 3.0 Unported License.
 */

class ThemeExtension
{
	#mediaQuery = undefined;

	initialize(naja) {
		this.#mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		this.#mediaQuery.addEventListener('change', () => this.#setTheme(this.#getStoredTheme()));
		naja.snippetHandler.addEventListener('afterUpdate', (event) => this.#updateSnippet(event.detail.snippet));

		const theme = this.#getStoredTheme();
		this.#setTheme(theme);
		this.#showActiveTheme(theme);
		this.#setRecaptchaTheme(document, theme);
		this.#attach(document);
	}


	#updateSnippet(snippet) {
		const theme = this.#getStoredTheme();
		this.#showActiveTheme(theme);
		this.#setRecaptchaTheme(snippet, theme);
		this.#attach(snippet);
	}


	#attach(snippet) {
		snippet.querySelectorAll('[data-bs-theme-value]').forEach((toggle) => {
			toggle.addEventListener('click', () => {
				const theme = toggle.getAttribute('data-bs-theme-value');
				localStorage.setItem('theme', theme);
				this.#setTheme(theme);
				this.#showActiveTheme(theme, true);
			});
		});
	}


	#setTheme(theme) {
		if (theme === 'auto') {
			theme = this.#getSystemTheme();
		}

		document.documentElement.setAttribute('data-bs-theme', theme);
		document.dispatchEvent(new CustomEvent('switch.bs.theme', {
			detail: { theme: theme, time: new Date() },
			cancelable: true,
			bubbles: true,
		}));
	}


	#showActiveTheme(theme, focus = false) {
		const themeSwitcher = document.querySelector('#bs-theme');

		if (!themeSwitcher) {
			return;
		}

		const activeThemeIcon = document.querySelector('#bs-theme .theme-icon-active');
		const btnToActive = document.querySelector(`[data-bs-theme-value="${theme}"]`);
		const btnToCheck = document.querySelector(`[data-bs-theme-value="${theme}"] i.fa-check`);
		const svgOfActiveBtn = btnToActive.getAttribute('data-bs-theme-icon');

		document.querySelectorAll('[data-bs-theme-value]').forEach((element) => {
			const themeIcon = element.getAttribute('data-bs-theme-icon');
			const checkIcon = element.querySelector('i.fa-check');

			activeThemeIcon.classList.remove(themeIcon);
			checkIcon.classList.add('d-none');
			element.classList.remove('active');
		});

		btnToActive.classList.add('active');
		btnToCheck.classList.remove('d-none');
		activeThemeIcon.classList.add(svgOfActiveBtn);

		if (focus) {
			themeSwitcher.focus();
		}
	}


	#setRecaptchaTheme(snippet, theme) {
		if (theme === 'auto') {
			theme = this.#getSystemTheme();
		}

		snippet.querySelectorAll('.g-recaptcha').forEach((element) => {
			element.setAttribute('data-theme', theme);
		});
	}


	#getStoredTheme() {
		return localStorage.getItem('theme') ?? 'auto';
	}


	#getSystemTheme() {
		return this.#mediaQuery.matches ? 'dark' : 'light';
	}
}

// ? Auto register the extension in Naja.js
if (typeof naja !== 'undefined') {
	naja?.registerExtension(new ThemeExtension);
}
