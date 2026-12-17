import type {ExecutionContext} from 'ava';
import type {TypeDef_CookieOptions} from '#annex/cookies.js';

import test from 'ava';

// in the order of the module and its tests
import {
	getCookie,
	getCookies,
	setCookie,
	removeCookie,
} from '#annex/cookies.js';



// the tests share the page's cookie jar and its address, so they run one after the other, each starting without
// cookies on the page's root path (https://devtest.ifschleife.de/, see setup-dom.ts)
const PATHS_IN_USE:Array<string> = ['/', '/shop'];



// removes every cookie the page can see, also the ones written around annex, by expiring each raw name on every
// path the tests use; a nameless cookie is expired by writing a nameless one
function clearCookies():void {
	document.cookie.split(';').forEach((cookie:string):void => {
		const
			trimmedCookie:string = cookie.trim(),
			separatorIndex:number = trimmedCookie.indexOf('='),
			rawName:string = (separatorIndex < 0) ? '' : trimmedCookie.slice(0, separatorIndex)
		;

		if( trimmedCookie === '' ) return;

		PATHS_IN_USE.forEach((path:string):void => {
			document.cookie = `${rawName}=; max-age=0; path=${path}`;
		});
	});
}



// moves the page to another path, as a navigation would, so cookies of that path become visible
function visitPath(path:string):void {
	window.history.pushState({}, '', path);
}



// records the strings written to document.cookie while the closure runs, writing them on as before
function captureCookieWrites(closure:() => void):Array<string> {
	const writes:Array<string> = [];
	let prototype:object|null = Object.getPrototypeOf(document);
	let descriptor:PropertyDescriptor|undefined;

	while( (prototype !== null) && (descriptor === undefined) ){
		descriptor = Object.getOwnPropertyDescriptor(prototype, 'cookie');
		prototype = Object.getPrototypeOf(prototype);
	}

	const cookieDescriptor:PropertyDescriptor = descriptor as PropertyDescriptor;

	Object.defineProperty(document, 'cookie', {
		configurable : true,
		get : ():string => cookieDescriptor.get?.call(document) as string,
		set : (value:string):void => {
			writes.push(value);
			cookieDescriptor.set?.call(document, value);
		},
	});

	try {
		closure();
	} finally {
		Reflect.deleteProperty(document, 'cookie');
	}

	return writes;
}



// records the warnings annex logs while the closure runs, instead of printing them
function captureWarnings(closure:() => void):Array<string> {
	const
		warnings:Array<string> = [],
		originalWarn:typeof console.warn = console.warn
	;

	console.warn = (message:unknown):void => {
		warnings.push(`${message}`);
	};

	try {
		closure();
	} finally {
		console.warn = originalWarn;
	}

	return warnings;
}



test.beforeEach(():void => {
	visitPath('/');
	clearCookies();
});

test.after.always(():void => {
	visitPath('/');
	clearCookies();
});



test.serial('getCookie', (ava:ExecutionContext):void => {
	// a cookie set by annex reads back as it was set
	setCookie('language', 'de');
	ava.is(getCookie('language'), 'de');

	// names are trimmed
	ava.is(getCookie('  language '), 'de');

	// a missing cookie is null
	ava.is(getCookie('cart'), null);

	// names and values with characters a cookie cannot hold survive the round trip
	setCookie('preferences([ #ü ])', 'üäöÜÄÖß:::///___abc123');
	ava.is(getCookie('preferences([ #ü ])'), 'üäöÜÄÖß:::///___abc123');
	setCookie('filter', 'size=42; color="blue", 100% +/?#&é😀 %41');
	ava.is(getCookie('filter'), 'size=42; color="blue", 100% +/?#&é😀 %41');
	setCookie('recently-viewed', '{"json" : [true, false, "test"]}');
	ava.is(getCookie('recently-viewed'), '{"json" : [true, false, "test"]}');

	// a value a server wrote in double quotes reads without them
	document.cookie = 'theme="dark"';
	ava.is(getCookie('theme'), 'dark');

	// of two cookies with the same name, the one of the more specific path wins
	visitPath('/shop/cart');
	setCookie('currency', 'EUR');
	setCookie('currency', 'CHF', {path : '/shop'});
	ava.is(getCookie('currency'), 'CHF');
	visitPath('/');
	ava.is(getCookie('currency'), 'EUR');

	// a cookie that cannot be decoded is null and warned about, others are read without a warning
	document.cookie = 'broken=%E0%A4%A';
	ava.deepEqual(captureWarnings(():void => {
		ava.is(getCookie('language'), 'de');
	}), []);
	ava.deepEqual(captureWarnings(():void => {
		ava.is(getCookie('broken'), null);
	}), ['Cookies:getCookie | cookie "broken=%E0%A4%A" left out, decoding failed with "URIError: URI malformed"']);

	// a cookie written without "=" has no name, so no name reads it
	document.cookie = 'lonely';
	ava.is(getCookie('lonely'), null);

	// a name is needed
	ava.throws(():void => {
		getCookie('   ');
	}, {message : 'Cookies:getCookie | no usable name'});
	ava.throws(():void => {
		// @ts-expect-error: the name is required
		getCookie();
	}, {message : 'Cookies:getCookie | no usable name'});
	ava.throws(():void => {
		// @ts-expect-error: null is no name
		getCookie(null);
	}, {message : 'Cookies:getCookie | no usable name'});
});



test.serial('getCookies', (ava:ExecutionContext):void => {
	// nothing set, nothing found
	ava.deepEqual(getCookies(), {});
	ava.deepEqual(getCookies('language'), {});

	setCookie('language', 'de');
	setCookie('currency', 'EUR');
	setCookie('preferences([ #ü ])', 'üäöÜÄÖß:::///___abc123');

	// names as arguments or as one array, missing ones left out of the result, also when only one is asked for
	ava.deepEqual(getCookies('language', 'currency', 'cart'), {language : 'de', currency : 'EUR'});
	ava.deepEqual(getCookies(['language', 'preferences([ #ü ])']), {
		language : 'de',
		'preferences([ #ü ])' : 'üäöÜÄÖß:::///___abc123',
	});
	ava.deepEqual(getCookies(['language'], ' currency '), {language : 'de', currency : 'EUR'});
	ava.deepEqual(getCookies('language'), {language : 'de'});
	ava.deepEqual(getCookies('language', 'language'), {language : 'de'});

	// without names, or with an empty array, all of them
	const allCookies:Record<string, string> = {
		language : 'de',
		currency : 'EUR',
		'preferences([ #ü ])' : 'üäöÜÄÖß:::///___abc123',
	};
	ava.deepEqual(getCookies(), allCookies);
	ava.deepEqual(getCookies([]), allCookies);

	// of two cookies with the same name, the one of the more specific path wins, as in getCookie
	visitPath('/shop/cart');
	setCookie('currency', 'CHF', {path : '/shop'});
	ava.deepEqual(getCookies('currency'), {currency : 'CHF'});
	ava.is(getCookies().currency, 'CHF');
	visitPath('/');

	// cookies without a name are left out, and so are broken ones, with a warning
	document.cookie = 'lonely';
	document.cookie = 'broken=%E0%A4%A';
	ava.deepEqual(captureWarnings(():void => {
		ava.deepEqual(getCookies(), allCookies);
	}), ['Cookies:getCookies | cookie "broken=%E0%A4%A" left out, decoding failed with "URIError: URI malformed"']);

	// every name must be usable
	ava.throws(():void => {
		getCookies('language', '');
	}, {message : 'Cookies:getCookies | no usable name'});
	ava.throws(():void => {
		// @ts-expect-error: null is no name
		getCookies([null]);
	}, {message : 'Cookies:getCookies | no usable name'});
});



test.serial('setCookie', (ava:ExecutionContext):void => {
	let writes:Array<string>;

	// the returned value is the one read back
	ava.is(setCookie('language', 'de'), 'de');
	ava.is(setCookie('  language ', 'fr'), 'fr');
	ava.is(getCookie('language'), 'fr');
	ava.is(setCookie('coupon', ''), '');

	// a value that is no string is stored as its string
	// @ts-expect-error: values are strings, others are converted
	ava.is(setCookie('items', 42), '42');

	// without options: the whole site, samesite lax, a session cookie
	writes = captureCookieWrites(():void => {
		setCookie('language', 'de');
	});
	ava.deepEqual(writes, ['language=de; path=/; samesite=lax']);

	// options in the order of the attributes, keys in any case, values cut at a semicolon
	const options:TypeDef_CookieOptions = {
		expires : new Date(Date.UTC(2099, 0, 1)),
		'max-age' : 3600.9,
		path : '/shop;evil',
		secure : true,
		samesite : 'strict',
	};
	writes = captureCookieWrites(():void => {
		setCookie('consent', 'analytics', options);
	});
	ava.deepEqual(writes, [
		'consent=analytics; expires=Thu, 01 Jan 2099 00:00:00 GMT; max-age=3600; path=/shop; secure; samesite=strict',
	]);
	writes = captureCookieWrites(():void => {
		// @ts-expect-error: keys are documented in lower case, others work as well
		setCookie('consent', 'analytics', {sameSite : 'Strict', PATH : '/'});
	});
	ava.deepEqual(writes, ['consent=analytics; path=/; samesite=strict']);

	// samesite none is secure unless told otherwise, as browsers want it
	writes = captureCookieWrites(():void => {
		setCookie('embed', 'yes', {samesite : 'none'});
		setCookie('embed', 'yes', {samesite : 'none', secure : false});
	});
	ava.deepEqual(writes, ['embed=yes; path=/; secure; samesite=none', 'embed=yes; path=/; samesite=none']);

	// unknown keys are left out with a warning; httponly is one of them, since browsers refuse it from JavaScript
	ava.deepEqual(captureWarnings(():void => {
		writes = captureCookieWrites(():void => {
			// @ts-expect-error: expire and httponly are no options
			ava.is(setCookie('consent', 'analytics', {expire : 7, httponly : true}), 'analytics');
		});
	}), [
		'Cookies:setCookie | unknown option "expire" left out',
		'Cookies:setCookie | unknown option "httponly" left out',
	]);
	ava.deepEqual(writes, ['consent=analytics; path=/; samesite=lax']);

	// expires in days, fractions count, 0 and less remove the cookie; or as a Date
	ava.is(setCookie('banner', 'closed', {expires : 7}), 'closed');
	ava.is(setCookie('banner', 'closed', {expires : 0.25}), 'closed');
	ava.is(setCookie('banner', 'closed', {expires : 0}), null);
	ava.is(setCookie('banner', 'closed', {expires : new Date(Date.now() + 60_000)}), 'closed');
	ava.is(setCookie('banner', 'closed', {expires : new Date()}), null);
	ava.is(setCookie('banner', 'closed', {expires : -1}), null);

	// max-age in seconds, fractions dropped
	ava.is(setCookie('session-hint', 'returning', {'max-age' : 3600}), 'returning');
	ava.is(setCookie('session-hint', 'returning', {'max-age' : 0.9}), null);

	// a cookie of another path is set, but not visible here
	ava.is(setCookie('last-search', 'kittens', {path : '/shop'}), null);
	visitPath('/shop/cart');
	ava.is(getCookie('last-search'), 'kittens');

	// "auto" or an empty path leaves the path to the browser: the directory of the current page
	writes = captureCookieWrites(():void => {
		ava.is(setCookie('cart-step', 'payment', {path : 'auto'}), 'payment');
	});
	ava.deepEqual(writes, ['cart-step=payment; samesite=lax']);
	visitPath('/');
	ava.is(getCookie('cart-step'), null);

	// the browser refuses cookies for a foreign domain, takes the own one
	ava.is(setCookie('tracking', 'no', {domain : 'example.com'}), null);
	ava.is(setCookie('tracking', 'no', {domain : 'ifschleife.de'}), 'no');

	// a nullish value removes the cookie, also one set with max-age
	setCookie('session-hint', 'returning', {'max-age' : 3600});
	ava.is(setCookie('session-hint', null), null);
	ava.is(getCookie('session-hint'), null);
	setCookie('preferences([ #ü ])', 'üäöÜÄÖß:::///___abc123', {expires : 1});
	ava.is(setCookie('preferences([ #ü ])', undefined), null);

	// a name is needed, the option values must be usable
	ava.throws(():void => {
		setCookie('   ', 'de');
	}, {message : 'Cookies:setCookie | no usable name'});
	ava.throws(():void => {
		// @ts-expect-error: expires is a Date or a number
		setCookie('banner', 'closed', {expires : '7'});
	}, {message : 'Cookies:setCookie | expires must be a valid Date or a finite number of days'});
	ava.throws(():void => {
		setCookie('banner', 'closed', {expires : new Date('someday')});
	}, {message : 'Cookies:setCookie | expires must be a valid Date or a finite number of days'});
	ava.throws(():void => {
		setCookie('banner', 'closed', {expires : Infinity});
	}, {message : 'Cookies:setCookie | expires must be a valid Date or a finite number of days'});
	ava.throws(():void => {
		setCookie('session-hint', 'returning', {'max-age' : NaN});
	}, {message : 'Cookies:setCookie | max-age must be a finite number of seconds'});
	ava.throws(():void => {
		// @ts-expect-error: max-age is a number
		setCookie('session-hint', 'returning', {'max-age' : '3600'});
	}, {message : 'Cookies:setCookie | max-age must be a finite number of seconds'});
	ava.throws(():void => {
		// @ts-expect-error: samesite is one of three modes
		setCookie('consent', 'none', {samesite : 'sometimes'});
	}, {message : 'Cookies:setCookie | samesite must be one of "strict", "lax", "none"'});

	// nothing is written when the options are refused
	ava.is(getCookie('banner'), null);
});



test.serial('removeCookie', (ava:ExecutionContext):void => {
	let writes:Array<string>;

	// removes a cookie, written as expired, keeping its path and domain
	setCookie('language', 'de');
	writes = captureCookieWrites(():void => {
		ava.true(removeCookie('language'));
	});
	ava.deepEqual(writes, ['language=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/; samesite=lax']);
	ava.is(getCookie('language'), null);

	// a missing cookie is removed already
	ava.true(removeCookie('cart'));

	// also one set with max-age, or with an encoded name, or written around annex
	setCookie('session-hint', 'returning', {'max-age' : 3600});
	ava.true(removeCookie('session-hint'));
	setCookie('preferences([ #ü ])', 'üäöÜÄÖß:::///___abc123');
	ava.true(removeCookie('preferences([ #ü ])'));
	document.cookie = 'theme=dark; path=/';
	ava.true(removeCookie('theme'));

	// a cookie of another path needs that path
	visitPath('/shop/cart');
	setCookie('last-search', 'kittens', {path : '/shop'});
	ava.false(removeCookie('last-search'));
	ava.is(getCookie('last-search'), 'kittens');
	ava.true(removeCookie('last-search', {path : '/shop'}));

	// false while another cookie of the name is still visible
	setCookie('currency', 'EUR');
	setCookie('currency', 'CHF', {path : '/shop'});
	ava.false(removeCookie('currency'));
	ava.is(getCookie('currency'), 'CHF');
	ava.true(removeCookie('currency', {path : '/shop'}));
	visitPath('/');

	// options are checked as in setCookie
	ava.throws(():void => {
		removeCookie('');
	}, {message : 'Cookies:removeCookie | no usable name'});
	ava.throws(():void => {
		// @ts-expect-error: samesite is one of three modes
		removeCookie('consent', {samesite : 'sometimes'});
	}, {message : 'Cookies:removeCookie | samesite must be one of "strict", "lax", "none"'});
});
