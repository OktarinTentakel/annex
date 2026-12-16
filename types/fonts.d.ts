// generated from source/fonts.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Fonts
 */
/**
 * @namespace Fonts:waitForWebfonts
 */
/**
 * Waits for a list of webfonts to load. This includes the fact, that the font is ready to display and renders in the
 * browser's rendering engine and not just a completed request or a loaded resource.
 *
 * Also works for fonts, that have already been loaded.
 *
 * @param {String|String[]} fonts - the CSS-names of the fonts to wait for
 * @param {?String} [fallbackFontName=sans-serif] - the system font which the page falls back on if the webfont is not loaded
 * @param {?Number} [timeout=5000] - timeout in ms after which the call fails and the return value rejects
 * @returns {Basic.Deferred<Array<String>|String>} a Deferred, that resolves once all webfonts are available and rejects when the timeout is reached
 *
 * @memberof Fonts:waitForWebfonts
 * @alias waitForWebfonts
 * @example
 * waitForWebfonts(['purr-regular', 'scratch-light'], 'helvetica, sans-serif')
 *   .then(fonts => {
 *     document.body.classList.add('webfonts-loaded');
 *     alert(`${fonts.length} webfonts ready to render`);
 *   })
 *   .catch(error => {
 *     if( error.message === 'timeout' ){
 *       document.body.classList.add('webfonts-timeout');
 *     }
 *   })
 * ;
 */
export declare function waitForWebfonts(fonts: string | string[], fallbackFontName?: string | null, timeout?: number | null): Basic.Deferred<Array<string> | string>;
//# sourceMappingURL=fonts.d.ts.map