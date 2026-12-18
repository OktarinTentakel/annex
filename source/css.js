/**
 * ~CSS~
 *
 * Inline styles from plain objects, and the values CSS works with turned into what scripts need: numbers from
 * lengths, urls from `url()` values, rem from pixels.
 *
 * @file
 **/



/**
 * @namespace CSS
 **/

const MODULE_NAME = 'CSS';



//###[ IMPORTS ]########################################################################################################

import {
	assert,
	hasValue,
	isElement,
	isNaN,
	isNumber,
	isPlainObject,
	isSelector,
	isString,
	isSvg,
	orDefault,
} from './basic.js';
import {maskForRegEx} from './strings.js';



//###[ DATA ]###########################################################################################################

const STYLE_PROPERTIES = {
	// a nullish value removes a property together with its variants under all of these
	vendorPrefixes : ['-webkit-', '-moz-', '-ms-', '-o-', '-khtml-'],
	// the only prefix with an effect in the browsers annex targets, the one crossBrowser writes
	crossBrowserPrefix : '-webkit-',
	// properties where a bare number means something of its own (a count, a factor, a multiple), so a number is set as
	// it is, without trying px first, even where the property also takes a length; compared without a vendor prefix
	unitless : new Set([
		'animation-iteration-count',
		'aspect-ratio',
		'border-image-outset',
		'border-image-slice',
		'border-image-width',
		'column-count',
		'fill-opacity',
		'flex',
		'flex-grow',
		'flex-shrink',
		'flood-opacity',
		'font-size-adjust',
		'font-weight',
		'grid-column',
		'grid-column-end',
		'grid-column-start',
		'grid-row',
		'grid-row-end',
		'grid-row-start',
		'line-clamp',
		'line-height',
		'opacity',
		'order',
		'orphans',
		'scale',
		'shape-image-threshold',
		'stop-opacity',
		'stroke-miterlimit',
		'stroke-opacity',
		'tab-size',
		'widows',
		'z-index',
		'zoom',
	]),
};



//###[ HELPERS ]########################################################################################################

/**
 * Turns a style key into the CSS property name setProperty expects: camelCase becomes kebab-case, a leading
 * uppercase vendor name a prefix (`WebkitTransition` and `webkitTransition` to `-webkit-transition`, `msTransform` to
 * `-ms-transform`), every other name lower case, as setProperty would make it (`Color` to `color`). Custom
 * properties stay as they are, since their names are case-sensitive.
 *
 * @param {string} key - the key as given in a styles object
 * @returns {string} the CSS property name
 * @private
 **/
function toPropertyName(key){
	if( key.startsWith('--') ) return key;

	// a key with a hyphen is a CSS name in any case ("Background-Color")
	if( key.includes('-') ) return key.toLowerCase();

	// one without is camelCase or a single word ("Color"), so only an uppercase letter after a lowercase one or a
	// digit starts a word
	const name = key.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();

	return (/^(webkit|moz|ms|o|khtml)-/).test(name) ? `-${name}` : name;
}



/**
 * Returns the name of a CSS property without its vendor prefix.
 *
 * @param {string} name - the CSS property name, possibly prefixed
 * @returns {string} the name without a prefix
 * @private
 **/
function removeVendorPrefix(name){
	const prefix = STYLE_PROPERTIES.vendorPrefixes.find(vendorPrefix => name.startsWith(vendorPrefix));

	return hasValue(prefix) ? name.slice(prefix.length) : name;
}



/**
 * Returns if crossBrowser should write a prefixed copy of a property: not for custom properties and not for names
 * that already have a prefix.
 *
 * @param {string} name - the CSS property name
 * @returns {boolean} true if a prefixed copy is to be written
 * @private
 **/
function needsPrefixedCopy(name){
	return !name.startsWith('-');
}



/**
 * Turns a style value into the string to write. Strings stay as they are. Numbers other than 0 become px, unless
 * the property is on the unitless list or the browser refuses the px value but accepts the bare number.
 *
 * @param {string} name - the CSS property name
 * @param {string|number} value - the value to write, a number finite
 * @returns {string} the value to pass to setProperty
 * @private
 **/
function toPropertyValue(name, value){
	if( !isNumber(value) ) return `${value}`;

	const
		bareValue = `${value}`,
		pixelValue = `${value}px`
	;

	if( (value === 0) || STYLE_PROPERTIES.unitless.has(removeVendorPrefix(name)) ) return bareValue;

	const css = globalThis.CSS;
	if(
		hasValue(css?.supports)
		&& !css.supports(name, pixelValue)
		&& css.supports(name, bareValue)
	) return bareValue;

	return pixelValue;
}



/**
 * Prepares a value for the prefixed copy of its property: in a transition, every `transform` becomes the prefixed
 * `transform` as well, since engines needing a prefixed transition also need a prefixed transform.
 *
 * @param {string} name - the unprefixed CSS property name
 * @param {string} value - the value as written for the unprefixed property
 * @returns {string} the value for the prefixed copy
 * @private
 **/
function toPrefixedPropertyValue(name, value){
	if( name !== 'transition' ) return value;

	// "transform" as a whole word only, so prefixed transforms and properties such as "transform-origin" stay as
	// they are; no lookbehind, which Safari reads only from 16.4 on
	return value.replace(
		/(^|[^\w-])transform(?![\w-])/g,
		(match, before) => `${before}${STYLE_PROPERTIES.crossBrowserPrefix}transform`
	);
}



/**
 * Removes a property from an element's inline style, for an unprefixed property also every vendor-prefixed variant.
 *
 * @param {HTMLElement|SVGElement} element - the element to change
 * @param {string} name - the CSS property name
 * @private
 **/
function removeProperty(element, name){
	if( needsPrefixedCopy(name) ){
		STYLE_PROPERTIES.vendorPrefixes.forEach(vendorPrefix => {
			element.style.removeProperty(`${vendorPrefix}${name}`);
		});
	}

	element.style.removeProperty(name);
}



/**
 * Decodes the escapes of a CSS string or url: a backslash and up to six hex digits (plus one optional whitespace)
 * stand for that code point, a backslash before any other character for the character itself.
 *
 * @param {string} value - the escaped value
 * @returns {string} the decoded value
 * @private
 **/
function decodeCssEscapes(value){
	return value.replace(/\\(?:([\da-f]{1,6})\s?|([^\da-f\n]))/gi, (match, hexDigits, character) => {
		if( hasValue(character) ) return character;

		const codePoint = parseInt(hexDigits, 16);

		// the code points CSS replaces, since no string may hold them
		if( (codePoint === 0) || (codePoint > 0x10FFFF) || ((codePoint >= 0xD800) && (codePoint <= 0xDFFF)) ){
			return '\uFFFD';
		}

		return String.fromCodePoint(codePoint);
	});
}



/**
 * Finds every `url()` in a CSS value and returns the urls, decoded and with the base url substituted. A `url(` right
 * after a letter, digit, `_` or `-` is part of another name and does not count; empty urls are left out.
 *
 * @param {*} urlValue - the CSS value, as passed to a public function
 * @param {*} baseUrl - the start of urls to replace, as passed to a public function
 * @param {*} baseUrlSubstitution - what replaces it, as passed to a public function
 * @returns {Array<string>} the urls in the order of the value
 * @private
 **/
function extractCssUrls(urlValue, baseUrl, baseUrlSubstitution){
	urlValue = orDefault(urlValue, '', 'str');
	baseUrl = orDefault(baseUrl, null, 'str');
	baseUrlSubstitution = orDefault(baseUrlSubstitution, null, 'str');

	// double-quoted, single-quoted or unquoted, an unquoted url without quotes, parentheses or whitespace unless escaped
	const urlFunctionRex = /url\(\s*(?:"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|((?:[^"'()\s\\]|\\.)*))\s*\)/gi;

	return Array.from(urlValue.matchAll(urlFunctionRex))
		.filter(match => (match.index === 0) || !(/[\w-]/).test(urlValue[match.index - 1]))
		.map(match => decodeCssEscapes(match[1] ?? match[2] ?? match[3]))
		.filter(url => url !== '')
		.map(url => {
			return hasValue(baseUrl, baseUrlSubstitution)
				? url.replace(new RegExp(`^${maskForRegEx(baseUrl)}`), baseUrlSubstitution)
				: url
			;
		})
	;
}



/**
 * Reads the font size an element is rendered with, in pixels.
 *
 * @param {HTMLElement|SVGElement} element - the element to measure
 * @returns {number} the font size in px, NaN if the element has no computed style
 * @private
 **/
function getFontSizePx(element){
	const view = element.ownerDocument?.defaultView ?? globalThis;

	return cssValueToNumber(view.getComputedStyle(element).getPropertyValue('font-size'));
}



//###[ EXPORTS ]########################################################################################################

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
export function applyStyles(element, styles, crossBrowser=false, returnCssStyleDeclaration=false){
	const __methodName__ = 'applyStyles';

	crossBrowser = orDefault(crossBrowser, false, 'bool');
	returnCssStyleDeclaration = orDefault(returnCssStyleDeclaration, false, 'bool');

	assert(
		isElement(element) || isSvg(element),
		`${MODULE_NAME}:${__methodName__} | element is neither an HTML nor an SVG element`
	);
	assert(isPlainObject(styles), `${MODULE_NAME}:${__methodName__} | styles must be a plain object`);

	Object.entries(styles).forEach(([key, value]) => {
		assert(
			!isNumber(value) || Number.isFinite(value),
			`${MODULE_NAME}:${__methodName__} | value of "${key}" is no finite number`
		);
	});

	const writtenStyles = {};

	Object.entries(styles).forEach(([key, value]) => {
		const name = toPropertyName(key);

		if( !hasValue(value) ){
			removeProperty(element, name);

			return;
		}

		const propertyValue = toPropertyValue(name, value);

		if( crossBrowser && needsPrefixedCopy(name) ){
			const
				prefixedName = `${STYLE_PROPERTIES.crossBrowserPrefix}${name}`,
				prefixedValue = toPrefixedPropertyValue(name, propertyValue)
			;

			element.style.setProperty(prefixedName, prefixedValue);
			writtenStyles[prefixedName] = prefixedValue;
		}

		element.style.setProperty(name, propertyValue);
		writtenStyles[name] = propertyValue;
	});

	return returnCssStyleDeclaration ? element.style : writtenStyles;
}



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
export function cssValueToNumber(value){
	return parseFloat(orDefault(value, '', 'str'));
}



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
export function cssUrlValueToUrl(urlValue, baseUrl=null, baseUrlSubstitution=null){
	return extractCssUrls(urlValue, baseUrl, baseUrlSubstitution)[0] ?? null;
}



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
export function cssUrlValueToUrls(urlValue, baseUrl=null, baseUrlSubstitution=null){
	return extractCssUrls(urlValue, baseUrl, baseUrlSubstitution);
}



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
export function remByPx(px, initial='html'){
	const
		__methodName__ = 'remByPx',
		pixels = cssValueToNumber(px)
	;

	initial = orDefault(initial, 'html');

	let base;
	if( isElement(initial) || isSvg(initial) ){
		base = getFontSizePx(initial);
	} else {
		base = cssValueToNumber(initial);

		if( isNaN(base) ){
			assert(
				isString(initial) && isSelector(initial),
				`${MODULE_NAME}:${__methodName__} | initial is neither a number nor a valid selector`
			);

			const element = globalThis.document.querySelector(initial);
			assert(hasValue(element), `${MODULE_NAME}:${__methodName__} | selector "${initial}" finds no element`);

			base = getFontSizePx(element);
		}
	}

	const rem = pixels / base;

	return ((base > 0) && Number.isFinite(rem)) ? `${rem}rem` : null;
}
