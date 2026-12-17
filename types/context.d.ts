// generated from source/context.js by `make build`, edit the doc blocks there, never this file
/**
 * ~CONTEXT~
 *
 * What the page runs in: the device and its input, the display, and the languages of the browser and the document.
 *
 * @file
 **/
import { Observable } from './basic.js';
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
export declare function contextHasHighDpi(): boolean;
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
export declare function getBrowserScrollbarWidth(): number;
/**
 * How the user interacts with the page: "pointer" for a mouse, a touchpad or a pen, "touch" for a finger.
 *
 *
 * @memberof Context
 **/
export type TypeDef_InteractionType = "pointer" | "touch";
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
export declare function detectInteractionType(): TypeDef_InteractionType;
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
export declare function observeInteractionType(): Observable<TypeDef_InteractionType>;
/**
 * The kind of Apple device: "ipad", "iphone", "ipod" or "mac".
 *
 *
 * @memberof Context
 **/
export type TypeDef_AppleDevice = "ipad" | "iphone" | "ipod" | "mac";
/**
 * An additional test for detectAppleDevice, getting the detected device and returning the one to report instead.
 *
 * @param {TypeDef_AppleDevice} appleDevice - the detected device
 * @returns {?TypeDef_AppleDevice} the device to report, null for none
 *
 * @memberof Context
 **/
export type TypeDef_AppleDeviceTest = (appleDevice: TypeDef_AppleDevice) => TypeDef_AppleDevice | null;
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
export declare function detectAppleDevice(additionalTest?: TypeDef_AppleDeviceTest | null): TypeDef_AppleDevice | null;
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
export declare function getBrowserLanguage(fallbackLanguage?: string | null): string | null;
/**
 * A locale, split up: what getLocale and getBrowserLocale return.
 *
 *
 * @property {?string} code - the language tag in its canonical form, e.g. "en-GB", "zh-Hant-TW" or "de"; null if
 *   there is none
 * @property {?string} country - the tag's region in lower case, e.g. "gb"; null if the tag has none
 * @property {?string} language - the tag's language in lower case, e.g. "en"; null if there is no tag
 * @property {boolean} isFallback - true if the tag is the fallback passed in, since none was found
 *
 * @memberof Context
 **/
export type TypeDef_LocaleInformation = {
    /**
     * - the language tag in its canonical form, e.g. "en-GB", "zh-Hant-TW" or "de"; null if
     * there is none
     */
    code: string | null;
    /**
     * - the tag's region in lower case, e.g. "gb"; null if the tag has none
     */
    country: string | null;
    /**
     * - the tag's language in lower case, e.g. "en"; null if there is no tag
     */
    language: string | null;
    /**
     * - true if the tag is the fallback passed in, since none was found
     */
    isFallback: boolean;
};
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
export declare function getLocale(element?: Element | null, fallbackLanguage?: string | null): TypeDef_LocaleInformation;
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
export declare function getBrowserLocale(fallbackLanguage?: string | null): TypeDef_LocaleInformation;
//# sourceMappingURL=context.d.ts.map