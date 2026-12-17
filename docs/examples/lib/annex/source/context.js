/**
 * ~CONTEXT~
 *
 * What the page runs in: the device and its input, the display, and the languages of the browser and the document.
 *
 * @file
 **/



/**
 * @namespace Context
 **/

// every module names itself for its error messages; context throws none of its own, so the name is unused here
// eslint-disable-next-line no-unused-vars
const MODULE_NAME = 'Context';



//###[ IMPORTS ]########################################################################################################

import {
	hasValue,
	isFunction,
	orDefault,
	Observable,
} from './basic.js';



//###[ DATA ]###########################################################################################################

const
	INTERACTION_TYPE_DETECTION = {
		// pointer events report what really caused them, so the mouse events a touch device simulates after a tap,
		// which are no pointer events, never reach the detection
		eventNames : ['pointerdown', 'pointermove'],
		interactionTypesByPointerType : {
			mouse : 'pointer',
			pen : 'pointer',
			touch : 'touch',
		},
		// a safety margin on top: a mouse pointer event this soon after a touch is ignored, should an engine or an
		// assistive tool report a simulated one as a mouse pointer; delays a real switch to a mouse by at most this
		mouseAfterTouchGuardMs : 1000,
	},
	APPLE_DEVICES_BY_FAMILY = {
		iPad : 'ipad',
		iPhone : 'iphone',
		iPod : 'ipod',
		Macintosh : 'mac',
	}
;



//###[ STATE ]##########################################################################################################

let
	/** @type {?Observable<TypeDef_InteractionType>} */
	interactionTypeObservable = null,
	lastTouchTimeStamp = -Infinity
;



//###[ HELPERS ]########################################################################################################

/**
 * Guesses the interaction type before any input happened: touch if the device's primary pointer is coarse (a finger),
 * pointer if it is fine (a mouse, a touchpad or a pen), so touchscreen laptops start as pointer. Without media queries,
 * a device reporting touch points counts as touch.
 *
 * @returns {TypeDef_InteractionType} the guessed interaction type
 * @private
 **/
function guessInteractionType(){
	if( isFunction(globalThis.matchMedia) ){
		return globalThis.matchMedia('(pointer: coarse)').matches ? 'touch' : 'pointer';
	}

	return (('ontouchstart' in globalThis.document) && (globalThis.navigator.maxTouchPoints > 0))
		? 'touch'
		: 'pointer'
	;
}



/**
 * Sets the interaction type from a pointer event: touch for a finger, pointer for a mouse or a pen. Other pointer
 * types leave it as it is, and so does a mouse within the guard time after the last touch.
 *
 * @param {PointerEvent} event - a pointerdown or pointermove event
 * @private
 **/
function updateInteractionType(event){
	const interactionType = INTERACTION_TYPE_DETECTION.interactionTypesByPointerType[event.pointerType];

	if( !hasValue(interactionType) ) return;

	if( interactionType === 'touch' ){
		lastTouchTimeStamp = event.timeStamp;
	} else if( (event.timeStamp - lastTouchTimeStamp) < INTERACTION_TYPE_DETECTION.mouseAfterTouchGuardMs ){
		return;
	}

	interactionTypeObservable.setValue(interactionType);
}



/**
 * Returns the Observable holding the interaction type, creating it on the first call with a guess and setting up the
 * listeners that keep it up to date. They listen on the window in the capture phase, so no handler of the page can
 * keep an event from them by stopping its propagation.
 *
 * @returns {Observable<TypeDef_InteractionType>} the module's interaction type Observable
 * @private
 **/
function getInteractionTypeObservable(){
	if( !hasValue(interactionTypeObservable) ){
		interactionTypeObservable = new Observable(guessInteractionType());

		INTERACTION_TYPE_DETECTION.eventNames.forEach(eventName => {
			globalThis.addEventListener(eventName, updateInteractionType, {capture : true, passive : true});
		});
	}

	return interactionTypeObservable;
}



/**
 * Splits a language tag into its language and its country and writes it in the canonical form of BCP 47: language
 * in lower case, script in title case, region in upper case, extensions left out. Underscores count as hyphens, as
 * some systems write them (`en_us`). A tag that `Intl.Locale` rejects is split at its first hyphen instead.
 *
 * @param {*} tag - the language tag, e.g. "en-GB", "zh-Hant-TW" or "de"
 * @returns {?{code : string, country : ?string, language : string}} the canonical tag as code, the region in lower
 *   case as country (null without one) and the language in lower case; null for a missing or empty tag
 * @private
 **/
function parseLanguageTag(tag){
	if( !hasValue(tag) ) return null;

	const normalizedTag = `${tag}`.trim().replaceAll('_', '-');

	if( normalizedTag === '' ) return null;

	try {
		const locale = new Intl.Locale(normalizedTag);

		return {
			code : locale.baseName,
			country : locale.region?.toLowerCase() ?? null,
			language : locale.language,
		};
	} catch {
		const
			parts = normalizedTag.split('-'),
			language = parts[0].toLowerCase(),
			country = (hasValue(parts[1]) && (parts[1] !== '')) ? parts[1].toLowerCase() : null
		;

		return {
			code : hasValue(country) ? `${language}-${country.toUpperCase()}` : language,
			country,
			language,
		};
	}
}



/**
 * Builds the locale information of a language tag, using the fallback tag if the tag is missing or empty.
 *
 * @param {*} tag - the language tag to describe
 * @param {*} fallbackTag - the language tag to use instead, if the first one is missing or empty
 * @returns {TypeDef_LocaleInformation} the locale information, every field but isFallback null without any tag
 * @private
 **/
function createLocaleInformation(tag, fallbackTag){
	let
		parsedTag = parseLanguageTag(tag),
		isFallback = false
	;

	if( !hasValue(parsedTag) ){
		parsedTag = parseLanguageTag(fallbackTag);
		isFallback = hasValue(parsedTag);
	}

	return {
		code : parsedTag?.code ?? null,
		country : parsedTag?.country ?? null,
		language : parsedTag?.language ?? null,
		isFallback,
	};
}



//###[ EXPORTS ]########################################################################################################

/**
 * @namespace Context:contextHasHighDpi
 **/

/**
 * Tells whether the display would show high DPI graphics sharper: whether it has at least 1.5 device pixels per
 * CSS pixel.
 *
 * @returns {boolean} true if the display has high DPI, false if not or if the browser does not support media queries
 *
 * @memberof Context:contextHasHighDpi
 * @alias contextHasHighDpi
 * @example
 * if( contextHasHighDpi() ){
 *     document.querySelectorAll('img[data-src-2x]').forEach(image => {
 *         image.src = image.dataset.src2x;
 *     });
 * }
 **/
export function contextHasHighDpi(){
	if( !isFunction(globalThis.matchMedia) ) return false;

	return globalThis.matchMedia(
		'only screen and (-webkit-min-device-pixel-ratio: 1.5),'
		+'only screen and (min-resolution: 1.5dppx)'
	).matches;
}



/**
 * @namespace Context:getBrowserScrollbarWidth
 **/

/**
 * Measures the width the browser's scrollbars take from the content, in pixels. It is 0 where scrollbars overlay the
 * content, as on most touch devices and with macOS's default setting.
 *
 * Needed where an element's width is computed from the viewport: `100vw` includes the page's scrollbar, so an element
 * that wide overflows the page by the scrollbar's width wherever the scrollbar takes space.
 *
 * The measurement briefly adds an invisible, scrolling box with a child to the body and returns how much narrower the
 * child is than the box.
 *
 * @returns {number} the scrollbar width in pixels
 *
 * @memberof Context:getBrowserScrollbarWidth
 * @alias getBrowserScrollbarWidth
 * @example
 * banner.style.width = `calc(100vw - ${getBrowserScrollbarWidth()}px)`;
 **/
export function getBrowserScrollbarWidth(){
	const sandbox = globalThis.document.createElement('div');
	sandbox.style.visibility = 'hidden';
	sandbox.style.opacity = '0';
	sandbox.style.pointerEvents = 'none';
	sandbox.style.overflow = 'scroll';
	sandbox.style.position = 'fixed';
	sandbox.style.top = '0';
	sandbox.style.right = '0';
	sandbox.style.left = '0';
	// firefox needs a container to be at least 30px high to display a scrollbar
	sandbox.style.height = '50px';

	const scrollbarEnforcer = globalThis.document.createElement('div');
	scrollbarEnforcer.style.width = '100%';
	scrollbarEnforcer.style.height = '100px';

	sandbox.appendChild(scrollbarEnforcer);
	globalThis.document.body.appendChild(sandbox);

	const scrollbarWidth = sandbox.offsetWidth - scrollbarEnforcer.offsetWidth;

	globalThis.document.body.removeChild(sandbox);

	return scrollbarWidth;
}



/**
 * How the user interacts with the page: "pointer" for a mouse, a touchpad or a pen, "touch" for a finger.
 *
 * @typedef {"pointer"|"touch"} TypeDef_InteractionType
 *
 * @memberof Context
 **/

/**
 * @namespace Context:detectInteractionType
 **/

/**
 * Tells how the user interacts with the page right now: "pointer" for a mouse, a touchpad or a pen, "touch" for a
 * finger. Use observeInteractionType to be told about changes.
 *
 * The first call guesses from the device's primary input: touch if it is coarse, as on phones and tablets, pointer
 * otherwise, so a touchscreen laptop starts as pointer. From then on, the input itself decides: a touch switches to
 * "touch", a mouse moving or clicking to "pointer". This follows the pointer events' own report of what caused them,
 * so the mouse events a touch device simulates after a tap never count as a mouse, and handlers of the page that stop
 * an event's propagation do not hide it from the detection. A mouse within a second after the last touch is ignored as
 * well, so a device with both, such as a convertible, switches to "pointer" at most a second after a touch.
 *
 * @returns {TypeDef_InteractionType} the current interaction type
 *
 * @memberof Context:detectInteractionType
 * @alias detectInteractionType
 * @see observeInteractionType
 * @example
 * detectInteractionType()
 * //=> 'pointer'
 *
 * if( detectInteractionType() === 'touch' ){
 *     menu.classList.add('large-targets');
 * }
 **/
export function detectInteractionType(){
	return getInteractionTypeObservable().getValue();
}



/**
 * @namespace Context:observeInteractionType
 **/

/**
 * Returns an Observable of how the user interacts with the page: "pointer" for a mouse, a touchpad or a pen, "touch"
 * for a finger. Subscribe to it to react when the user switches, e.g. on a convertible.
 *
 * Every call returns the same Observable, so a subscription holds for the whole page. How the type is detected and
 * when it changes is explained at detectInteractionType.
 *
 * @returns {Observable<TypeDef_InteractionType>} the Observable of the current interaction type
 *
 * @memberof Context:observeInteractionType
 * @alias observeInteractionType
 * @see detectInteractionType
 * @example
 * observeInteractionType().getValue()
 * //=> 'pointer'
 *
 * observeInteractionType().subscribe(interactionType => {
 *     document.body.classList.toggle('touch', interactionType === 'touch');
 * });
 **/
export function observeInteractionType(){
	return getInteractionTypeObservable();
}



/**
 * The kind of Apple device: "ipad", "iphone", "ipod" or "mac".
 *
 * @typedef {"ipad"|"iphone"|"ipod"|"mac"} TypeDef_AppleDevice
 *
 * @memberof Context
 **/

/**
 * An additional test for detectAppleDevice, getting the detected device and returning the one to report instead.
 *
 * @callback TypeDef_AppleDeviceTest
 * @param {TypeDef_AppleDevice} appleDevice - the detected device
 * @returns {?TypeDef_AppleDevice} the device to report, null for none
 *
 * @memberof Context
 **/

/**
 * @namespace Context:detectAppleDevice
 **/

/**
 * Tells whether the page runs on an Apple device and on which kind.
 *
 * The user agent decides; if it names no Apple device, the platform does. An iPad reports itself as a Mac since
 * iPadOS 13, so a Mac with more than one touch point counts as an iPad.
 *
 * Where your own knowledge is better, e.g. for a device the user agent does not tell apart, pass a test of your
 * own: it gets the detected device and returns the one to report. It runs only on Apple devices.
 *
 * @param {?TypeDef_AppleDeviceTest} [additionalTest=null] - a test getting the detected device and returning the one
 *   to report instead
 * @returns {?TypeDef_AppleDevice} the detected device, null if it is none of Apple's
 *
 * @memberof Context:detectAppleDevice
 * @alias detectAppleDevice
 * @example
 * detectAppleDevice()
 * //=> null
 *
 * const isIos = ['iphone', 'ipod', 'ipad'].includes(detectAppleDevice());
 **/
export function detectAppleDevice(additionalTest=null){
	const platformFamily = /^(iPhone|iPad|iPod|Mac)/.exec(globalThis.navigator.platform)?.[0] ?? null;

	let family = /iPhone|iPad|iPod|Macintosh/.exec(globalThis.navigator.userAgent)?.[0]
		?? ((platformFamily === 'Mac') ? 'Macintosh' : platformFamily)
	;

	if( !hasValue(family) ) return null;

	if( (family === 'Macintosh') && (globalThis.navigator.maxTouchPoints > 1) ){
		family = 'iPad';
	}

	const appleDevice = APPLE_DEVICES_BY_FAMILY[family];

	return isFunction(additionalTest) ? additionalTest(appleDevice) : appleDevice;
}



/**
 * @namespace Context:getBrowserLanguage
 **/

/**
 * Returns the browser's preferred language, as the user ranked them in the browser's settings.
 *
 * The language comes as a tag in its canonical form, whichever way the browser writes it: language in lower case,
 * script in title case, region in upper case (`en-US`, `zh-Hant-TW`, `de`). Underscores count as hyphens.
 *
 * @param {?string} [fallbackLanguage=null] - the language tag to return if the browser reports none, written in the
 *   canonical form as well
 * @returns {?string} the preferred language, the fallback if there is none, null without either
 *
 * @memberof Context:getBrowserLanguage
 * @alias getBrowserLanguage
 * @see getBrowserLocale
 * @example
 * getBrowserLanguage()
 * //=> 'en-US'
 **/
export function getBrowserLanguage(fallbackLanguage=null){
	const browserLanguage = [
		globalThis.navigator?.languages?.[0],
		...['language', 'browserLanguage', 'userLanguage', 'systemLanguage'].map(key => globalThis.navigator?.[key]),
	]
		.map(language => parseLanguageTag(language))
		.find(parsedTag => hasValue(parsedTag))
	;

	return (browserLanguage ?? parseLanguageTag(fallbackLanguage))?.code ?? null;
}



/**
 * A locale, split up: what getLocale and getBrowserLocale return.
 *
 * @typedef {Object} TypeDef_LocaleInformation
 *
 * @property {?string} code - the language tag in its canonical form, e.g. "en-GB", "zh-Hant-TW" or "de"; null if
 *   there is none
 * @property {?string} country - the tag's region in lower case, e.g. "gb"; null if the tag has none
 * @property {?string} language - the tag's language in lower case, e.g. "en"; null if there is no tag
 * @property {boolean} isFallback - true if the tag is the fallback passed in, since none was found
 *
 * @memberof Context
 **/

/**
 * @namespace Context:getLocale
 **/

/**
 * Returns the locale of the document or of a part of it, as the `lang` attribute states it.
 *
 * An element without a `lang` attribute has the language of its closest ancestor with one, as in HTML. An empty
 * attribute states that the language is unknown, so it counts as none, and the fallback applies.
 *
 * The code comes in its canonical form, whichever way the attribute writes it: language in lower case, script in
 * title case, region in upper case (`en-US`, `zh-Hant-TW`, `de`); country and language are lower case. Underscores
 * count as hyphens.
 *
 * @param {?Element} [element=document.documentElement] - the element whose language to read
 * @param {?string} [fallbackLanguage=null] - the language tag to use if neither the element nor an ancestor states one
 * @returns {TypeDef_LocaleInformation} the locale as code, country and language, and whether it is the fallback
 *
 * @memberof Context:getLocale
 * @alias getLocale
 * @see TypeDef_LocaleInformation
 * @see getBrowserLocale
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/lang|lang on MDN}
 * @example
 * document.documentElement.lang = 'en-GB';
 *
 * getLocale()
 * //=> {code : 'en-GB', country : 'gb', language : 'en', isFallback : false}
 *
 * getLocale(document.body)
 * //=> {code : 'en-GB', country : 'gb', language : 'en', isFallback : false}
 *
 * document.documentElement.lang = '';
 *
 * getLocale(document.body, 'en-US')
 * //=> {code : 'en-US', country : 'us', language : 'en', isFallback : true}
 **/
export function getLocale(element=null, fallbackLanguage=null){
	// document.documentElement not as function default to prevent errors in document-less context on import
	element = orDefault(element, globalThis.document.documentElement);

	const lang = isFunction(element?.closest)
		? element.closest('[lang]')?.getAttribute('lang')
		: null
	;

	return createLocaleInformation(lang, fallbackLanguage);
}



/**
 * @namespace Context:getBrowserLocale
 **/

/**
 * Returns the locale of the browser's preferred language, as getBrowserLanguage reports it.
 *
 * The code comes in its canonical form, whichever way the browser writes it: language in lower case, script in
 * title case, region in upper case (`en-US`, `zh-Hant-TW`, `de`); country and language are lower case.
 *
 * @param {?string} [fallbackLanguage=null] - the language tag to use if the browser reports no language
 * @returns {TypeDef_LocaleInformation} the locale as code, country and language, and whether it is the fallback
 *
 * @memberof Context:getBrowserLocale
 * @alias getBrowserLocale
 * @see TypeDef_LocaleInformation
 * @see getBrowserLanguage
 * @example
 * getBrowserLocale()
 * //=> {code : 'en-US', country : 'us', language : 'en', isFallback : false}
 **/
export function getBrowserLocale(fallbackLanguage=null){
	return createLocaleInformation(getBrowserLanguage(), fallbackLanguage);
}
