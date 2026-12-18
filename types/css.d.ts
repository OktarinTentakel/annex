// generated from source/css.js by `make build`, edit the doc blocks there, never this file
/**
 * ~CSS~
 *
 * Inline styles from plain objects, and the values CSS works with turned into what scripts need: numbers from
 * lengths, urls from `url()` values, rem from pixels.
 *
 * @file
 **/
/**
 * @namespace CSS:applyStyles
 **/
/**
 * Applies styles to an element's inline style, given as a plain object of properties and values.
 *
 * Properties may be written in CSS's kebab-case (`'margin-left'`), in camelCase as in JavaScript (`marginLeft`,
 * `WebkitUserSelect`) or as custom properties (`'--gap'`). A nullish value removes the property, together with its
 * vendor-prefixed variants.
 *
 * Numbers are a convenience for calculated values: most become pixels (`width : 100` is `'100px'`). Properties where
 * a bare number means something of its own get it as it is: counts and factors such as `z-index`, `opacity`,
 * `flex-grow` or `line-height` (`1.5` is a unitless line height, `'24px'` a fixed one), and any property whose value
 * the browser accepts only without a unit. 0 is always written as `'0'`. Strings are written as they are.
 *
 * Values go through `setProperty`, so the browser decides what to take: a value or property it does not support is
 * left out silently, and so is a value with `!important`. Set such styles by direct assignment instead.
 *
 * With `crossBrowser`, every property is also written with the `-webkit-` prefix, before the standard one, so the
 * standard value wins where engines treat both as one. Custom properties and names with a prefix of their own are
 * written once; in a prefixed `transition`, every `transform` gets the prefix too.
 *
 * @param {HTMLElement|SVGElement} element - the element to apply the styles to
 * @param {Object<string, (string|number|null|undefined)>} styles - the styles to apply, by property name; a nullish
 *   value removes the property
 * @param {?boolean} [crossBrowser=false] - true to also write a `-webkit-` prefixed copy of every property
 * @param {?boolean} [returnCssStyleDeclaration=false] - true to return the element's style declaration instead of
 *   the written styles
 * @returns {Object<string, string>|CSSStyleDeclaration} the written styles as a new object, by kebab-case property
 *   name (prefixed copies included, removed properties left out), whether the browser took them or not; or, with
 *   returnCssStyleDeclaration, the element's style declaration
 * @throws {Error} if element is neither an HTML nor an SVG element
 * @throws {Error} if styles is not a plain object
 * @throws {Error} if a value is a number that is not finite
 *
 * @memberof CSS:applyStyles
 * @alias applyStyles
 * @example
 * applyStyles(dialog, {zIndex : 100, width : 480, 'max-height' : '80vh'});
 * //=> {'z-index' : '100', width : '480px', 'max-height' : '80vh'}
 *
 * applyStyles(dialog, {'user-select' : 'none'}, true);
 * //=> {'-webkit-user-select' : 'none', 'user-select' : 'none'}
 *
 * applyStyles(dialog, {width : null, 'max-height' : null});
 * //=> {}
 *
 * applyStyles(dialog, {opacity : 0.5}, false, true).getPropertyValue('opacity');
 * //=> '0.5'
 *
 * applyStyles(dialog, {width : NaN});
 * //=> throws Error('CSS:applyStyles | value of "width" is no finite number')
 **/
export declare function applyStyles(element: HTMLElement | SVGElement, styles: Record<string, string | number | null | undefined>, crossBrowser?: boolean | null, returnCssStyleDeclaration?: boolean | null): Record<string, string> | CSSStyleDeclaration;
/**
 * @namespace CSS:cssValueToNumber
 **/
/**
 * Reads the number at the start of a CSS value, dropping its unit, whatever it is.
 *
 * Leading whitespace is skipped; everything from the first character that does not belong to the number is ignored,
 * so `'1.5em'` is 1.5 and `'12px 4px'` is 12. Values that do not start with a number, such as `'auto'` or
 * `'calc(1px + 2px)'`, give NaN.
 *
 * @param {?(string|number)} value - the CSS value to read
 * @returns {number} the number, NaN if the value does not start with one
 *
 * @memberof CSS:cssValueToNumber
 * @alias cssValueToNumber
 * @example
 * cssValueToNumber('99vh');
 * //=> 99
 *
 * cssValueToNumber('-0.5rem');
 * //=> -0.5
 *
 * cssValueToNumber('auto');
 * //=> NaN
 **/
export declare function cssValueToNumber(value: (string | number) | null): number;
/**
 * @namespace CSS:cssUrlValueToUrl
 **/
/**
 * Reads the first url of a CSS value with `url()` functions, such as a background, to use it in a request or a
 * `src` attribute.
 *
 * The url may be in double quotes, single quotes or none, with spaces around it, and with CSS escapes, which are
 * decoded. A `url(` inside another function, such as `image-set()`, counts; one right after a letter, digit or `-`
 * is part of another name and does not. Empty urls are skipped.
 *
 * To change where the url points, give the start to replace as baseUrl and its replacement as baseUrlSubstitution;
 * the replacement only happens with both, and only where the url starts with baseUrl.
 *
 * @param {?string} urlValue - the CSS value to read
 * @param {?string} [baseUrl=null] - the start of the url to replace, such as `'https://example.com'`
 * @param {?string} [baseUrlSubstitution=null] - what replaces baseUrl, such as `''` or `'..'`
 * @returns {?string} the first url, null if the value has none
 *
 * @memberof CSS:cssUrlValueToUrl
 * @alias cssUrlValueToUrl
 * @see cssUrlValueToUrls
 * @example
 * cssUrlValueToUrl('url("https://example.com/images/hero.jpg") center / cover no-repeat');
 * //=> 'https://example.com/images/hero.jpg'
 *
 * cssUrlValueToUrl('url("https://example.com/images/hero.jpg")', 'https://example.com', '..');
 * //=> '../images/hero.jpg'
 *
 * cssUrlValueToUrl('linear-gradient(white, black)');
 * //=> null
 **/
export declare function cssUrlValueToUrl(urlValue: string | null, baseUrl?: string | null, baseUrlSubstitution?: string | null): string | null;
/**
 * @namespace CSS:cssUrlValueToUrls
 **/
/**
 * Reads every url of a CSS value with `url()` functions, such as a background with several layers or an
 * `image-set()`, in the order they appear.
 *
 * The urls are read as in `cssUrlValueToUrl`: quoted or not, escapes decoded, empty ones skipped, baseUrl replaced
 * by baseUrlSubstitution where both are given.
 *
 * @param {?string} urlValue - the CSS value to read
 * @param {?string} [baseUrl=null] - the start of urls to replace, such as `'https://example.com'`
 * @param {?string} [baseUrlSubstitution=null] - what replaces baseUrl, such as `''` or `'..'`
 * @returns {Array<string>} the urls, empty if the value has none
 *
 * @memberof CSS:cssUrlValueToUrls
 * @alias cssUrlValueToUrls
 * @see cssUrlValueToUrl
 * @example
 * cssUrlValueToUrls('url(overlay.png), url("https://example.com/images/hero.jpg")');
 * //=> ['overlay.png', 'https://example.com/images/hero.jpg']
 *
 * cssUrlValueToUrls('image-set(url(hero.jpg) 1x, url(hero@2x.jpg) 2x)');
 * //=> ['hero.jpg', 'hero@2x.jpg']
 *
 * cssUrlValueToUrls('none');
 * //=> []
 **/
export declare function cssUrlValueToUrls(urlValue: string | null, baseUrl?: string | null, baseUrlSubstitution?: string | null): Array<string>;
/**
 * @namespace CSS:remByPx
 **/
/**
 * Converts a pixel value to rem, for a base font size taken from the page or given directly.
 *
 * By default the base is the font size the `html` element is rendered with, which is what rem refers to. Another
 * base may be a number of pixels, a CSS value in px (`'16px'`), a selector or an element, whose rendered font size
 * is used. Pass a fixed base where the root font size changes, for example with the viewport: the result is only
 * right for the size in effect at the moment of the call.
 *
 * @param {number|string} px - the pixel value to convert; a CSS value is read as a number, whatever its unit
 * @param {?(number|string|HTMLElement|SVGElement)} [initial='html'] - the base font size: a number of pixels, a CSS
 *   value, a selector or an element
 * @returns {?string} the value in rem, null if px is no number or the base is no positive size
 * @throws {Error} if initial is a string that is neither a number nor a valid selector
 * @throws {Error} if initial is a selector that finds no element
 *
 * @memberof CSS:remByPx
 * @alias remByPx
 * @example
 * remByPx(20, 16);
 * //=> '1.25rem'
 *
 * remByPx('24px', '16px');
 * //=> '1.5rem'
 *
 * remByPx(10, '.missing');
 * //=> throws Error('CSS:remByPx | selector ".missing" finds no element')
 **/
export declare function remByPx(px: number | string, initial?: (number | string | HTMLElement | SVGElement) | null): string | null;
//# sourceMappingURL=css.d.ts.map