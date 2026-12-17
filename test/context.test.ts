import type {ExecutionContext} from 'ava';
import type {Clock} from '@sinonjs/fake-timers';
import type {Observable, TypeDef_ObservableSubscription} from '#annex/basic.js';
import type {
	TypeDef_InteractionType,
	TypeDef_AppleDevice,
	TypeDef_LocaleInformation,
} from '#annex/context.js';

import test from 'ava';
import FakeTimers from '@sinonjs/fake-timers';

// in the order of the module and its tests
import {
	contextHasHighDpi,
	getBrowserScrollbarWidth,
	detectInteractionType,
	observeInteractionType,
	detectAppleDevice,
	getBrowserLanguage,
	getLocale,
	getBrowserLocale,
} from '#annex/context.js';



// the tests change globals (navigator, matchMedia, the clock), so they run one after the other; the interaction type
// is detected once per page, so its first guess is the one detectInteractionType's test sets up
let clock:Clock;



// gives navigator the values of a device for one case; Node's navigator, which the tests run with, reads them from
// its prototype, so own properties override them and deleting those restores Node's
function stubNavigator(values:Record<string, unknown>):() => void {
	Object.entries(values).forEach(([key, value]:[string, unknown]):void => {
		Object.defineProperty(navigator, key, {configurable : true, get : ():unknown => value});
	});

	return ():void => {
		Object.keys(values).forEach((key:string):void => {
			Reflect.deleteProperty(navigator, key);
		});
	};
}



// answers media queries the way a device would, by a test of the query; returns the restore function
function stubMatchMedia(matches:(query:string) => boolean):() => void {
	const original:PropertyDescriptor|undefined = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');

	Object.defineProperty(globalThis, 'matchMedia', {
		configurable : true,
		value : (query:string):MediaQueryList => ({matches : matches(query), media : query}) as MediaQueryList,
	});

	return ():void => {
		if( original ){
			Object.defineProperty(globalThis, 'matchMedia', original);
		} else {
			Reflect.deleteProperty(globalThis, 'matchMedia');
		}
	};
}



// dispatches a pointer event the way the browser does for an input, on an element in the page
function firePointerEvent(target:Element, type:string, pointerType:string):void {
	target.dispatchEvent(new PointerEvent(type, {bubbles : true, pointerType}));
}



// dispatches the mouse events a touch device simulates after a tap
function fireSimulatedMouseEvents(target:Element):void {
	['mousemove', 'mousedown', 'mouseup', 'click'].forEach((type:string):void => {
		target.dispatchEvent(new MouseEvent(type, {bubbles : true}));
	});
}



test.before(():void => {
	// jsdom stamps events with Date.now(), which the detection's guard after a touch compares
	clock = FakeTimers.install({toFake : ['Date']});
});

test.after.always(():void => {
	clock.uninstall();
});



test.serial('contextHasHighDpi', (ava:ExecutionContext):void => {
	let restoreMatchMedia:() => void;

	// a display with two device pixels per CSS pixel matches the resolution query
	restoreMatchMedia = stubMatchMedia((query:string):boolean => query.includes('min-resolution: 1.5dppx'));
	ava.true(contextHasHighDpi());
	restoreMatchMedia();

	// so does one only answering the prefixed query, as older WebKit
	restoreMatchMedia = stubMatchMedia((query:string):boolean => query.includes('-webkit-min-device-pixel-ratio: 1.5'));
	ava.true(contextHasHighDpi());
	restoreMatchMedia();

	// a standard display
	restoreMatchMedia = stubMatchMedia(():boolean => false);
	ava.false(contextHasHighDpi());
	restoreMatchMedia();

	// without media queries, nothing is known, so no high DPI
	restoreMatchMedia = stubMatchMedia(():boolean => false);
	Object.defineProperty(globalThis, 'matchMedia', {configurable : true, value : undefined});
	ava.false(contextHasHighDpi());
	restoreMatchMedia();
});



test.serial('getBrowserScrollbarWidth', (ava:ExecutionContext):void => {
	const
		original:PropertyDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth') as PropertyDescriptor,
		bodyChildCount:number = document.body.children.length
	;

	// jsdom lays nothing out, so every width is 0, as with overlay scrollbars
	ava.is(getBrowserScrollbarWidth(), 0);

	// a browser whose scrollbars take 15px: the scrolling box is 1024px wide, its content 15px less
	Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
		configurable : true,
		get() : number {
			return (this.style.overflow === 'scroll') ? 1024 : 1009;
		},
	});
	ava.is(getBrowserScrollbarWidth(), 15);
	Object.defineProperty(HTMLElement.prototype, 'offsetWidth', original);

	// the measurement leaves the page as it was
	ava.is(document.body.children.length, bodyChildCount);
});



test.serial('detectInteractionType', (ava:ExecutionContext):void => {
	document.body.innerHTML = `
		<nav><a href="#cart">Cart</a></nav>
		<button type="button">Order</button>
	`;

	const
		navigationLink:Element = document.querySelector('nav a') as Element,
		orderButton:Element = document.querySelector('button') as Element
	;

	// a navigation that keeps its events to itself, as many menus do
	navigationLink.addEventListener('pointerdown', (event:Event):void => event.stopPropagation());

	// the first call guesses from the primary pointer: coarse, as on a phone, is touch
	const restoreMatchMedia:() => void = stubMatchMedia((query:string):boolean => query === '(pointer: coarse)');
	ava.is(detectInteractionType(), 'touch');
	restoreMatchMedia();

	// a tap stays touch, and the mouse events the device simulates after it change nothing
	firePointerEvent(orderButton, 'pointerdown', 'touch');
	fireSimulatedMouseEvents(orderButton);
	ava.is(detectInteractionType(), 'touch');

	// a mouse pointer right after a touch is ignored, should a browser report a simulated one that way
	clock.tick(500);
	firePointerEvent(orderButton, 'pointermove', 'mouse');
	ava.is(detectInteractionType(), 'touch');

	// a mouse a second after the last touch switches to pointer, by moving or by clicking
	clock.tick(500);
	firePointerEvent(orderButton, 'pointermove', 'mouse');
	ava.is(detectInteractionType(), 'pointer');

	// a pen counts as pointer
	firePointerEvent(orderButton, 'pointerdown', 'pen');
	ava.is(detectInteractionType(), 'pointer');

	// a tap on the navigation switches to touch, though the navigation stops the event's propagation
	firePointerEvent(navigationLink, 'pointerdown', 'touch');
	fireSimulatedMouseEvents(navigationLink);
	ava.is(detectInteractionType(), 'touch');

	// pointer types a browser does not name leave the type as it is
	clock.tick(1000);
	firePointerEvent(orderButton, 'pointermove', '');
	ava.is(detectInteractionType(), 'touch');

	// back to the mouse, as for the next test
	firePointerEvent(orderButton, 'pointerdown', 'mouse');
	ava.is(detectInteractionType(), 'pointer');
});



test.serial('observeInteractionType', (ava:ExecutionContext):void => {
	document.body.innerHTML = '<button type="button">Order</button>';

	const
		orderButton:Element = document.querySelector('button') as Element,
		interactionType:Observable<TypeDef_InteractionType> = observeInteractionType(),
		changes:Array<string> = []
	;

	// one Observable for the whole page, holding what detectInteractionType reports
	ava.is(observeInteractionType(), interactionType);
	ava.is(interactionType.getValue(), detectInteractionType());

	// subscribers hear of every change, but not of events that change nothing
	const subscription:TypeDef_ObservableSubscription<TypeDef_InteractionType> = interactionType.subscribe(
		(newValue?:TypeDef_InteractionType, oldValue?:TypeDef_InteractionType):void => {
			changes.push(`${oldValue} -> ${newValue}`);
		}
	);
	firePointerEvent(orderButton, 'pointermove', 'mouse');
	firePointerEvent(orderButton, 'pointerdown', 'touch');
	firePointerEvent(orderButton, 'pointerdown', 'touch');
	clock.tick(1000);
	firePointerEvent(orderButton, 'pointermove', 'mouse');
	ava.deepEqual(changes, ['pointer -> touch', 'touch -> pointer']);

	interactionType.unsubscribe(subscription);
});



test.serial('detectAppleDevice', (ava:ExecutionContext):void => {
	let restoreNavigator:() => void;

	const DEVICES:Array<[string, Record<string, unknown>, TypeDef_AppleDevice|null]> = [
		[
			'iPhone',
			{userAgent : 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform : 'iPhone', maxTouchPoints : 5},
			'iphone',
		],
		[
			'iPad before iPadOS 13',
			{userAgent : 'Mozilla/5.0 (iPad; CPU OS 12_0 like Mac OS X)', platform : 'iPad', maxTouchPoints : 5},
			'ipad',
		],
		[
			'iPod',
			{userAgent : 'Mozilla/5.0 (iPod touch; CPU iPhone OS 12_0 like Mac OS X)', platform : 'iPod', maxTouchPoints : 5},
			'ipod',
		],
		[
			'Mac',
			{userAgent : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform : 'MacIntel', maxTouchPoints : 0},
			'mac',
		],
		[
			'iPad reporting itself as a Mac',
			{userAgent : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform : 'MacIntel', maxTouchPoints : 5},
			'ipad',
		],
		[
			'Mac with a user agent naming no device',
			{userAgent : 'Mozilla/5.0', platform : 'MacIntel', maxTouchPoints : 0},
			'mac',
		],
		[
			'iPhone with a user agent naming no device',
			{userAgent : 'Mozilla/5.0', platform : 'iPhone', maxTouchPoints : 5},
			'iphone',
		],
		[
			'Windows',
			{userAgent : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform : 'Win32', maxTouchPoints : 0},
			null,
		],
		[
			'Android',
			{userAgent : 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', platform : 'Linux armv8l', maxTouchPoints : 5},
			null,
		],
	];

	// the device from user agent, platform and touch points
	DEVICES.forEach(([deviceName, navigatorValues, appleDevice]:[string, Record<string, unknown>, TypeDef_AppleDevice|null]):void => {
		restoreNavigator = stubNavigator(navigatorValues);
		ava.is(detectAppleDevice(), appleDevice, deviceName);
		restoreNavigator();
	});

	// a test of your own decides on Apple devices: here an app's web view on a Mac counts as an iPad
	const isIpadApp:boolean = true;
	let testCallCount:number = 0;
	const reportAppAsIpad = (appleDevice:TypeDef_AppleDevice):TypeDef_AppleDevice|null => {
		testCallCount++;
		return ((appleDevice === 'mac') && isIpadApp) ? 'ipad' : appleDevice;
	};

	restoreNavigator = stubNavigator({userAgent : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform : 'MacIntel', maxTouchPoints : 0});
	ava.is(detectAppleDevice(reportAppAsIpad), 'ipad');
	ava.is(detectAppleDevice(null), 'mac');
	restoreNavigator();

	// it does not run on other devices
	restoreNavigator = stubNavigator({userAgent : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform : 'Win32', maxTouchPoints : 0});
	ava.is(detectAppleDevice(reportAppAsIpad), null);
	restoreNavigator();
	ava.is(testCallCount, 1);
});



test.serial('getBrowserLanguage', (ava:ExecutionContext):void => {
	let restoreNavigator:() => void;

	// the first of the preferred languages, in canonical form, whichever way the browser writes it
	restoreNavigator = stubNavigator({languages : ['de-de', 'en-US'], language : 'de-de'});
	ava.is(getBrowserLanguage(), 'de-DE');
	restoreNavigator();
	restoreNavigator = stubNavigator({languages : ['en_us']});
	ava.is(getBrowserLanguage(), 'en-US');
	restoreNavigator();
	restoreNavigator = stubNavigator({languages : ['ZH-HANT-TW']});
	ava.is(getBrowserLanguage(), 'zh-Hant-TW');
	restoreNavigator();
	restoreNavigator = stubNavigator({languages : ['fr']});
	ava.is(getBrowserLanguage(), 'fr');
	restoreNavigator();

	// a tag Intl.Locale rejects is split at its first hyphen
	restoreNavigator = stubNavigator({languages : ['de-at-x']});
	ava.is(getBrowserLanguage(), 'de-AT');
	restoreNavigator();

	// without a list of languages, or with an empty one, the browser's single language
	restoreNavigator = stubNavigator({languages : undefined, language : 'it-IT'});
	ava.is(getBrowserLanguage(), 'it-IT');
	restoreNavigator();
	restoreNavigator = stubNavigator({languages : [''], language : 'nl'});
	ava.is(getBrowserLanguage(), 'nl');
	restoreNavigator();

	// without any language, the fallback, in canonical form as well, or null
	restoreNavigator = stubNavigator({languages : [], language : undefined});
	ava.is(getBrowserLanguage('de_at'), 'de-AT');
	ava.is(getBrowserLanguage(), null);
	ava.is(getBrowserLanguage(''), null);
	restoreNavigator();

	// a language of the browser wins over the fallback
	restoreNavigator = stubNavigator({languages : ['en-GB']});
	ava.is(getBrowserLanguage('de-DE'), 'en-GB');
	restoreNavigator();
});



test.serial('getLocale', (ava:ExecutionContext):void => {
	document.documentElement.lang = 'en-GB';
	document.body.innerHTML = `
		<p>Delivery in two days.</p>
		<section lang="fr-ca"><p>Livraison en deux jours.</p></section>
		<section lang="zh_hant_tw"><p>兩天內送達。</p></section>
		<svg lang="de"><text>Lieferung in zwei Tagen.</text></svg>
		<section lang=""><p>Lorem ipsum.</p></section>
	`;

	const
		paragraphs:Array<Element> = Array.from(document.querySelectorAll('p')),
		svgText:Element = document.querySelector('svg text') as Element,
		unknownLanguageParagraph:Element = paragraphs[3]
	;

	// the document's language
	ava.deepEqual(getLocale(), {code : 'en-GB', country : 'gb', language : 'en', isFallback : false});
	ava.deepEqual(getLocale(null), getLocale());
	ava.deepEqual(getLocale(document.documentElement, 'de-DE'), getLocale());

	// an element without lang has its closest ancestor's
	ava.deepEqual(getLocale(paragraphs[0]), {code : 'en-GB', country : 'gb', language : 'en', isFallback : false});
	ava.deepEqual(getLocale(paragraphs[1]), {code : 'fr-CA', country : 'ca', language : 'fr', isFallback : false});
	ava.deepEqual(getLocale(paragraphs[2]), {code : 'zh-Hant-TW', country : 'tw', language : 'zh', isFallback : false});
	ava.deepEqual(getLocale(svgText), {code : 'de', country : null, language : 'de', isFallback : false});

	// an empty lang states an unknown language: the fallback, or nothing
	const noLocale:TypeDef_LocaleInformation = {code : null, country : null, language : null, isFallback : false};
	ava.deepEqual(getLocale(unknownLanguageParagraph, 'en-US'), {code : 'en-US', country : 'us', language : 'en', isFallback : true});
	ava.deepEqual(getLocale(unknownLanguageParagraph), noLocale);
	ava.deepEqual(getLocale(unknownLanguageParagraph, ''), noLocale);

	// a document without lang
	document.documentElement.removeAttribute('lang');
	ava.deepEqual(getLocale(paragraphs[0], 'de_de'), {code : 'de-DE', country : 'de', language : 'de', isFallback : true});
	ava.deepEqual(getLocale(), noLocale);

	document.body.innerHTML = '';
});



test.serial('getBrowserLocale', (ava:ExecutionContext):void => {
	let restoreNavigator:() => void;

	// the browser's preferred language, split up
	restoreNavigator = stubNavigator({languages : ['en-us']});
	ava.deepEqual(getBrowserLocale(), {code : 'en-US', country : 'us', language : 'en', isFallback : false});
	ava.deepEqual(getBrowserLocale('de-DE'), {code : 'en-US', country : 'us', language : 'en', isFallback : false});
	restoreNavigator();
	restoreNavigator = stubNavigator({languages : ['zh-Hant-TW']});
	ava.deepEqual(getBrowserLocale(), {code : 'zh-Hant-TW', country : 'tw', language : 'zh', isFallback : false});
	restoreNavigator();

	// without any language, the fallback, marked as such, or nothing
	restoreNavigator = stubNavigator({languages : [], language : undefined});
	ava.deepEqual(getBrowserLocale('de-DE'), {code : 'de-DE', country : 'de', language : 'de', isFallback : true});
	ava.deepEqual(getBrowserLocale(), {code : null, country : null, language : null, isFallback : false});
	restoreNavigator();
});
