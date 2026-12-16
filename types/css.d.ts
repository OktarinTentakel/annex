// generated from source/css.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module CSS
 */
/**
 * @namespace CSS:applyStyles
 */
/**
 * Applies CSS definitions to an HTMLElement by providing a plain object of property-value-pairs.
 *
 * Properties may be written as default CSS kebab-case properties such as "margin-left" or as JS
 * camel-cased versions such as "marginLeft".
 *
 * Providing a real JS number without a unit will be treated as a pixel value, so defining "'line-height' : 0" will
 * actually result in a 1px line-height. To actually set a unit-less value, just set the value as a string:
 * "'line-height' : '0'".
 *
 * Generally all CSS values are usually strings (this is also the way JS handles this),
 * treating plain numbers as pixels is just a convenience feature, since pixels are most likely to be
 * calculated values, where it is bothersome and error-prone to add the "px" all the time.
 *
 * To remove a property, just set the value to a nullish value. Deleting a property also tries to remove all
 * vendor prefixed variants.
 *
 * This function uses CSSStyleDeclaration.setProperty instead of direct style assignments. This means, that the
 * browser itself decides which value to apply, based on the support of the property. This means, the style object
 * will not be polluted with vendor stuff the browser does not support, but this also means, that all non-standard
 * properties might be refused. If you really need to set something out of spec, use direct style assignment instead.
 *
 * @param {HTMLElement} element - the element to apply the styles to, use null or undefined as value to remove a prop
 * @param {Object.<string,string|number>} styles - the styles to apply, provided as a plain object,
 *   defining property-value-pairs
 * @param {boolean} [crossBrowser=false] - set this to true, to automatically generate vendor-prefixed
 *   versions of all provided properties
 * @param {boolean} [returnCssStyleDeclaration=false] - set this to true, return the CSSStyleDeclaration
 *   of the element after the style application, rather than the plain object, which may contain changes from the
 *   function execution, like vendor additions
 * @returns {Object.<string,string|number>|CSSStyleDeclaration} the applied/active styles
 * @throws {Error} if element is not an HTMLElement
 * @throws {Error} if styles is not a plain object
 *
 * @memberof CSS:applyStyles
 * @alias applyStyles
 * @example
 * applyStyles(document.body, {backgroundColor : red, transition : 'all 200ms'}, true);
 *
 * applyStyles(document.querySelector('main'), {'font-family' : 'serif'}, false, true);
 */
export declare function applyStyles(element: HTMLElement, styles: Record<string, string | number>, crossBrowser?: boolean, returnCssStyleDeclaration?: boolean): Record<string, string | number> | CSSStyleDeclaration;
/**
 * @namespace CSS:cssValueToNumber
 */
/**
 * Converts a CSS value to a number without a unit.
 *
 * Integers will be returned as integers, float as floats.
 *
 * @param {string|number} value - the CSS value to convert
 * @returns {number|NaN} true number representation of the given value or NaN if the value is not parsable
 *
 * @memberof CSS:cssValueToNumber
 * @alias cssValueToNumber
 * @example
 * document.querySelector('main').style.setProperty('width', '99vh');
 * cssValueToNumber(document.querySelector('main').style.getPropertyValue('width'));
 * //=> 99
 */
export declare function cssValueToNumber(value: string | number): number | NaN;
/**
 * @namespace CSS:cssUrlValueToUrl
 */
/**
 * Converts a CSS URL value ("url('/foo/bar/baz.jpg')") to a plain URL usable in requests or src attributes.
 *
 * @param {string} urlValue - the URL-value from CSS
 * @param {?string} [baseUrl=null] - if you want to replace the base URL with something else like a relative path,
 *   define the base URL here (has no effect without baseUrlSubstitution)
 * @param {?string} [baseUrlSubstitution=null] - if you want to replace the base URL with something else
 *   like a relative path, define the substitution here (has no effect without baseUrl)
 * @returns {string|Array.<string>|null} the extracted URL (or list of URLs if value contained several) with
 *   substitutions (if defined) or null if no URL values were found
 *
 * @memberof CSS:cssUrlValueToUrl
 * @alias cssUrlValueToUrl
 * @example
 * cssUrlValueToUrl('url("https://foobar.com/test.jpg")', 'https://foobar.com', '..');
 * //=> '../test.jpg'
 *
 * cssUrlValueToUrl(`url(/foo/bar),
 * url('https://google.de') url("test.jpg"),url(omg.svg)
 * url(http://lol.com)`);
 * //=> ['/foo/bar', 'https://google.com', 'test.jpg', 'omg.svg', 'http://lol.com']
 */
export declare function cssUrlValueToUrl(urlValue: string, baseUrl?: string | null, baseUrlSubstitution?: string | null): string | Array<string> | null;
/**
 * @namespace CSS:remByPx
 */
/**
 * Calculates a rem value based on a given px value.
 *
 * As a default, this method takes the font-size (supposedly being in px) of the html-container.
 * You can overwrite this behavior by setting initial to a number to use as a base px value or
 * to a string, which then defines a new selector for an element to get the initial font-size from.
 * You can also provide an HTMLElement directly, but keep in mind that the element's font size definition
 * has to be in pixels to make this work.
 *
 * In most cases you will have to define the initial value via a constant or a selector to a container
 * with non-changing font-size, since you can never be sure which relative font-size applies atm, even on the first
 * call, after DOM ready, since responsive definitions might already be active, returning a viewport-specific
 * size.
 *
 * @param  {number|string} px - the pixel value to convert to rem
 *   (you can also provide a CSS string value, but we do not check or handle the unit)
 * @param  {number|string|HTMLElement} [initial='html'] - either a pixel value to use as a conversion base,
 *   a selector for an element to get the initial font-size from, or the element itself;
 *   keep in mind that the element's font-size definition has to be in px
 * @returns {string|null} the rem value string to use in a CSS definition or null if the value could not be calculated
 * @throws {Error} if given selector in initial does not return an element
 *
 * @memberof CSS:remByPx
 * @alias remByPx
 * @example
 * remByPx(20, 16);
 * //=> '1.25rem'
 *
 * remByPx('100px', 'p.has-base-fontsize');
 */
export declare function remByPx(px: number | string, initial?: number | string | HTMLElement): string | null;
//# sourceMappingURL=css.d.ts.map