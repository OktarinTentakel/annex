/**
 * ~COOKIES~
 *
 * Reading, writing and removing the page's cookies through `document.cookie`, with names and values encoded, so any
 * string survives the round trip.
 *
 * @file
 **/



/**
 * @namespace Cookies
 **/

const MODULE_NAME = 'Cookies';



//###[ IMPORTS ]########################################################################################################

import {
	assert,
	hasValue,
	isDate,
	isNaN,
	orDefault,
} from './basic.js';
import {warn} from './logging.js';



//###[ DATA ]###########################################################################################################

const COOKIE_OPTIONS = {
	// the attributes setCookie writes, in this order; option keys naming anything else are left out with a warning
	attributeNames : ['expires', 'max-age', 'path', 'domain', 'secure', 'samesite'],
	sameSiteModes : ['strict', 'lax', 'none'],
	msPerDay : 24 * 60 * 60 * 1000,
};



//###[ HELPERS ]########################################################################################################

/**
 * Encodes a string to be stored as a cookie value: percent-encodes everything a cookie value must not contain
 * (whitespace, quotes, commas, semicolons, backslashes, non-ASCII) and keeps the rest readable.
 *
 * @param {string} value - the value to encode
 * @returns {string} the encoded value
 * @private
 **/
function encodeCookieValue(value){
	return encodeURIComponent(value).replace(/%(2[346BF]|3[AC-F]|40|5[BDE]|60|7[BCD])/g, decodeURIComponent);
}



/**
 * Decodes a cookie value read from `document.cookie`: drops surrounding double quotes, which servers may add, and
 * decodes percent-encoded sequences.
 *
 * @param {string} value - the value as stored
 * @returns {string} the decoded value
 * @throws {URIError} if a percent-encoded sequence is no valid UTF-8
 * @private
 **/
function decodeCookieValue(value){
	if( (value.length > 1) && value.startsWith('"') && value.endsWith('"') ){
		value = value.slice(1, -1);
	}

	return value.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
}



/**
 * Encodes a string to be used as a cookie name: percent-encodes everything a name must not contain, brackets
 * included, which encodeURIComponent leaves as they are.
 *
 * @param {string} name - the name to encode
 * @returns {string} the encoded name
 * @private
 **/
function encodeCookieName(name){
	return encodeURIComponent(name)
		.replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent)
		.replace(/[()]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
	;
}



/**
 * Decodes a cookie name read from `document.cookie`.
 *
 * @param {string} name - the name as stored
 * @returns {string} the decoded name
 * @throws {URIError} if a percent-encoded sequence is no valid UTF-8
 * @private
 **/
function decodeCookieName(name){
	return decodeURIComponent(name);
}



/**
 * Turns a name argument into a cookie name: a string without surrounding whitespace, which must not be empty.
 *
 * @param {*} name - the name as passed to a public function
 * @param {string} methodName - the public function's name, for error messages
 * @returns {string} the trimmed name
 * @throws {Error} if the name is missing or empty after trimming
 * @private
 **/
function normalizeCookieName(name, methodName){
	const normalizedName = hasValue(name) ? `${name}`.trim() : '';

	assert(normalizedName !== '', `${MODULE_NAME}:${methodName} | no usable name`);

	return normalizedName;
}



/**
 * Decodes one entry of `document.cookie`, its value only if its name is wanted, so cookies nobody asked for are never
 * decoded and never warned about. Cookies without a name are left out, and so are cookies that cannot be decoded,
 * with a warning.
 *
 * @param {string} cookie - one entry of `document.cookie`, as between the semicolons
 * @param {string} methodName - the public function's name, for warnings
 * @param {Function} isWanted - gets the decoded name as a string, returns true if the value is needed (no closure
 *   type here: TypeScript 7 cannot parse it, and a callback typedef would be exported for a private helper)
 * @returns {?{name : string, value : string}} the decoded cookie, null if it has no name, is not wanted or cannot be
 *   decoded
 * @private
 **/
function parseCookie(cookie, methodName, isWanted){
	const
		trimmedCookie = cookie.trim(),
		separatorIndex = trimmedCookie.indexOf('=')
	;

	// a cookie written without "=" has a value but no name
	if( separatorIndex < 1 ) return null;

	try {
		const name = decodeCookieName(trimmedCookie.slice(0, separatorIndex)).trim();

		if( (name === '') || !isWanted(name) ) return null;

		return {
			name,
			value : decodeCookieValue(trimmedCookie.slice(separatorIndex + 1)),
		};
	} catch(error){
		warn(`${MODULE_NAME}:${methodName} | cookie "${trimmedCookie}" left out, decoding failed with "${error}"`);

		return null;
	}
}



/**
 * Reads one cookie visible to the page, decoded. Of several cookies with the same name, which browsers list with the
 * most specific path first, the first that can be decoded wins.
 *
 * @param {string} methodName - the public function's name, for warnings
 * @param {string} name - the name of the cookie to read
 * @returns {?string} the cookie's value, null if there is no such cookie
 * @private
 **/
function readCookie(methodName, name){
	for( const cookie of `${globalThis.document.cookie ?? ''}`.split(';') ){
		const parsedCookie = parseCookie(cookie, methodName, cookieName => cookieName === name);

		if( hasValue(parsedCookie) ) return parsedCookie.value;
	}

	return null;
}



/**
 * Reads the cookies visible to the page, decoded. Of several cookies with the same name, which browsers list with
 * the most specific path first, the first that can be decoded wins, as in readCookie.
 *
 * @param {string} methodName - the public function's name, for warnings
 * @param {?Set<string>} [names=null] - the names to read, all cookies if null
 * @returns {Map<string, string>} the values by name, in the order of `document.cookie`
 * @private
 **/
function readCookies(methodName, names=null){
	const cookies = new Map();

	for( const cookie of `${globalThis.document.cookie ?? ''}`.split(';') ){
		const parsedCookie = parseCookie(
			cookie,
			methodName,
			cookieName => !cookies.has(cookieName) && (!hasValue(names) || names.has(cookieName))
		);

		if( hasValue(parsedCookie) ){
			cookies.set(parsedCookie.name, parsedCookie.value);
		}
	}

	return cookies;
}



/**
 * Checks the cookie options and fills in their defaults. Keys are compared in lower case; keys naming no attribute
 * of `COOKIE_OPTIONS` are left out with a warning.
 *
 * @param {?TypeDef_CookieOptions} options - the options as passed to a public function
 * @param {string} methodName - the public function's name, for messages
 * @returns {{expires : ?Date, 'max-age' : ?number, path : string, domain : ?string, secure : boolean, samesite :
 *   string}} the complete options, expires as a Date, max-age in whole seconds, path "" for the browser's default
 * @throws {Error} if expires, max-age or samesite has an unusable value
 * @private
 **/
function normalizeCookieOptions(options, methodName){
	const
		errorPrefix = `${MODULE_NAME}:${methodName}`,
		optionsByName = {}
	;

	Object.entries(orDefault(options, {})).forEach(([key, value]) => {
		const name = key.toLowerCase();

		if( COOKIE_OPTIONS.attributeNames.includes(name) ){
			optionsByName[name] = value;
		} else {
			warn(`${errorPrefix} | unknown option "${key}" left out`);
		}
	});

	let expires = optionsByName.expires ?? null;
	if( Number.isFinite(expires) ){
		expires = new Date(Date.now() + (expires * COOKIE_OPTIONS.msPerDay));
	}
	assert(
		!hasValue(expires) || (isDate(expires) && !isNaN(expires.getTime())),
		`${errorPrefix} | expires must be a valid Date or a finite number of days`
	);

	let maxAge = optionsByName['max-age'] ?? null;
	assert(!hasValue(maxAge) || Number.isFinite(maxAge), `${errorPrefix} | max-age must be a finite number of seconds`);
	if( hasValue(maxAge) ){
		maxAge = Math.trunc(maxAge);
	}

	let path = orDefault(optionsByName.path, '/', 'str').trim();
	if( path === 'auto' ){
		path = '';
	}

	const samesite = orDefault(optionsByName.samesite, 'lax', 'str').trim().toLowerCase();
	assert(
		COOKIE_OPTIONS.sameSiteModes.includes(samesite),
		`${errorPrefix} | samesite must be one of "${COOKIE_OPTIONS.sameSiteModes.join('", "')}"`
	);

	return {
		expires,
		'max-age' : maxAge,
		path,
		domain : orDefault(optionsByName.domain, null, 'str', ['']),
		// browsers refuse a cookie with samesite "none" unless it is secure
		secure : orDefault(optionsByName.secure, samesite === 'none', 'bool'),
		samesite,
	};
}



/**
 * Writes a cookie to `document.cookie`. Attributes that are null, false or empty are left out, true ones are
 * written as a flag.
 *
 * @param {string} name - the cookie's name, not yet encoded
 * @param {string} value - the cookie's value, already encoded
 * @param {object} options - the options as returned by normalizeCookieOptions
 * @private
 **/
function writeCookie(name, value, options){
	const attributes = COOKIE_OPTIONS.attributeNames
		.filter(attributeName => {
			const option = options[attributeName];

			return hasValue(option) && (option !== false) && (option !== '');
		})
		.map(attributeName => {
			const option = options[attributeName];

			if( option === true ) return attributeName;

			// a semicolon would end the attribute and start a new one, so only what comes before it is written
			return `${attributeName}=${(isDate(option) ? option.toUTCString() : `${option}`).split(';')[0]}`;
		})
	;

	globalThis.document.cookie = [`${encodeCookieName(name)}=${value}`, ...attributes].join('; ');
}



/**
 * Writes a cookie as expired, so the browser deletes it: an empty value, a max-age of 0 and an expiry date in the
 * past, which also covers a cookie set with max-age.
 *
 * @param {string} name - the cookie's name, not yet encoded
 * @param {object} options - the options as returned by normalizeCookieOptions, matching the cookie's path and domain
 * @private
 **/
function expireCookie(name, options){
	writeCookie(name, '', {...options, expires : new Date(0), 'max-age' : 0});
}



//###[ EXPORTS ]########################################################################################################

/**
 * The attributes a cookie is written with. Keys are compared in lower case (`sameSite` works too); keys naming
 * nothing below are left out with a warning.
 *
 * Cookies set by JavaScript cannot be HttpOnly: browsers refuse them.
 *
 * @typedef {Object} TypeDef_CookieOptions
 *
 * @property {?Date|number} [expires=null] - when the cookie expires: a Date, or a number of days from now (fractions
 *   count, 0.5 is twelve hours); without expires and max-age, the cookie ends with the browser session
 * @property {?number} [max-age=null] - how many seconds the cookie lives, fractions dropped; wins over expires where
 *   both are set
 * @property {?string} [path='/'] - the path the cookie belongs to: "/" for the whole site; "auto" or "" for the
 *   browser's default, the directory of the current page
 * @property {?string} [domain=null] - the domain the cookie is sent to, its subdomains included; without one, only
 *   the current host gets it
 * @property {?boolean} [secure=false] - true to send the cookie over https only; true by default with samesite
 *   "none", since browsers refuse such a cookie otherwise
 * @property {?("strict"|"lax"|"none")} [samesite='lax'] - when the cookie goes along with requests from other sites:
 *   "strict" never, "lax" with top-level navigations (the browsers' own default), "none" always
 *
 * @memberof Cookies
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
 **/



/**
 * @namespace Cookies:getCookie
 **/

/**
 * Reads a cookie's value by its name, decoded (percent-encoding and surrounding double quotes removed).
 *
 * The name is trimmed. Of several cookies with the same name, set for different paths or domains, the first one
 * the browser lists wins, which is the one with the most specific path.
 *
 * @param {string} name - the cookie's name
 * @returns {?string} the cookie's value, null if there is no such cookie
 * @throws {Error} if the name is missing or empty
 *
 * @memberof Cookies:getCookie
 * @alias getCookie
 * @see getCookies
 * @see setCookie
 * @see removeCookie
 * @example
 * setCookie('language', 'de');
 * getCookie('language');
 * //=> 'de'
 *
 * getCookie('cart');
 * //=> null
 **/
export function getCookie(name){
	const
		__methodName__ = 'getCookie',
		cookieName = normalizeCookieName(name, __methodName__)
	;

	return readCookie(__methodName__, cookieName);
}



/**
 * @namespace Cookies:getCookies
 **/

/**
 * Reads several cookies at once, or all of them, as a dictionary of decoded values by name.
 *
 * Pass the names as arguments or as one array; without names, or with an empty array, every cookie the page can
 * see is returned. Names are trimmed; names without a cookie are missing from the result. Of several cookies with
 * the same name, the first one the browser lists wins, as in `getCookie`. Cookies without a name are left out, and
 * so are cookies whose name or value cannot be decoded, with a warning.
 *
 * @param {...(string|Array<string>)} names - the cookies' names, none for all cookies
 * @returns {Object<string, string>} the values of the found cookies by name, empty if none was found
 * @throws {Error} if a name is missing or empty
 *
 * @memberof Cookies:getCookies
 * @alias getCookies
 * @see getCookie
 * @see setCookie
 * @see removeCookie
 * @example
 * setCookie('language', 'de');
 * setCookie('currency', 'EUR');
 * getCookies('language', 'currency', 'cart');
 * //=> {language : 'de', currency : 'EUR'}
 *
 * getCookies(['language', 'currency']);
 * //=> {language : 'de', currency : 'EUR'}
 *
 * getCookies();
 * //=> {language : 'de', currency : 'EUR'}
 **/
export function getCookies(...names){
	const
		__methodName__ = 'getCookies',
		cookieNames = names.flat().map(name => normalizeCookieName(name, __methodName__))
	;

	return Object.fromEntries(readCookies(__methodName__, (cookieNames.length > 0) ? new Set(cookieNames) : null));
}



/**
 * @namespace Cookies:setCookie
 **/

/**
 * Sets a cookie, encoding its name and value, so any string can be stored and read back as it was.
 *
 * The name is trimmed. Without options, the cookie belongs to the whole site (path "/"), is sent along with
 * top-level navigations from other sites (samesite "lax") and ends with the browser session. A nullish value
 * removes the cookie instead, as `removeCookie` does.
 *
 * Browsers silently refuse some cookies: one for a foreign domain, a secure one on a page served over http, one
 * larger than about 4 KB. The returned value tells whether the cookie arrived.
 *
 * @param {string} name - the cookie's name
 * @param {?string} [value=null] - the value to store, a value that is no string as its string; nullish removes the
 *   cookie
 * @param {?TypeDef_CookieOptions} [options=null] - the attributes to write the cookie with
 * @returns {?string} the cookie's value as read back after setting it; null if the browser refused it, or, for a
 *   nullish value, if the removal worked
 * @throws {Error} if the name is missing or empty
 * @throws {Error} if expires is neither a valid Date nor a finite number
 * @throws {Error} if max-age is not a finite number
 * @throws {Error} if samesite is none of "strict", "lax" and "none"
 *
 * @memberof Cookies:setCookie
 * @alias setCookie
 * @see getCookie
 * @see getCookies
 * @see removeCookie
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie
 * @example
 * setCookie('consent', 'analytics; marketing', {expires : 30});
 * //=> 'analytics; marketing'
 *
 * setCookie('session-hint', 'returning', {'max-age' : 3600, samesite : 'strict'});
 * //=> 'returning'
 *
 * setCookie('consent', 'none', {samesite : 'sometimes'});
 * //=> throws Error('Cookies:setCookie | samesite must be one of "strict", "lax", "none"')
 **/
export function setCookie(name, value=null, options=null){
	const
		__methodName__ = 'setCookie',
		cookieName = normalizeCookieName(name, __methodName__),
		cookieOptions = normalizeCookieOptions(options, __methodName__)
	;

	if( hasValue(value) ){
		writeCookie(cookieName, encodeCookieValue(`${value}`), cookieOptions);
	} else {
		expireCookie(cookieName, cookieOptions);
	}

	return getCookie(cookieName);
}



/**
 * @namespace Cookies:removeCookie
 **/

/**
 * Removes a cookie by writing it again as expired.
 *
 * A cookie is only removed by options naming the path and domain it was set with: a cookie set with
 * `{path : '/shop'}` needs `{path : '/shop'}` to be removed, too. Other options do not matter.
 *
 * @param {string} name - the cookie's name
 * @param {?TypeDef_CookieOptions} [options=null] - the cookie's path and domain, as it was set
 * @returns {boolean} true if no cookie of that name is visible anymore; false if the removal failed or another
 *   cookie of the same name, set for another path or domain, is still there
 * @throws {Error} if the name is missing or empty
 * @throws {Error} if expires, max-age or samesite in the options have unusable values (see `setCookie`)
 *
 * @memberof Cookies:removeCookie
 * @alias removeCookie
 * @see getCookie
 * @see getCookies
 * @see setCookie
 * @example
 * setCookie('last-search', 'kittens', {path : '/shop'});
 * removeCookie('last-search', {path : '/shop'});
 * //=> true
 **/
export function removeCookie(name, options=null){
	const
		__methodName__ = 'removeCookie',
		cookieName = normalizeCookieName(name, __methodName__)
	;

	expireCookie(cookieName, normalizeCookieOptions(options, __methodName__));

	return getCookie(cookieName) === null;
}
