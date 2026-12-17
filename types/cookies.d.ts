// generated from source/cookies.js by `make build`, edit the doc blocks there, never this file
/**
 * ~COOKIES~
 *
 * Reading, writing and removing the page's cookies through `document.cookie`, with names and values encoded, so any
 * string survives the round trip.
 *
 * @file
 **/
/**
 * The attributes a cookie is written with. Keys are compared in lower case (`sameSite` works too); keys naming
 * nothing below are left out with a warning.
 *
 * Cookies set by JavaScript cannot be HttpOnly: browsers refuse them.
 *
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
export type TypeDef_CookieOptions = {
    /**
     * - when the cookie expires: a Date, or a number of days from now (fractions
     * count, 0.5 is twelve hours); without expires and max-age, the cookie ends with the browser session
     */
    expires?: (Date | null) | number;
    /**
     * - how many seconds the cookie lives, fractions dropped; wins over expires where
     * both are set
     */
    "max-age"?: number | null;
    /**
     * - the path the cookie belongs to: "/" for the whole site; "auto" or "" for the
     * browser's default, the directory of the current page
     */
    path?: string | null;
    /**
     * - the domain the cookie is sent to, its subdomains included; without one, only
     * the current host gets it
     */
    domain?: string | null;
    /**
     * - true to send the cookie over https only; true by default with samesite
     * "none", since browsers refuse such a cookie otherwise
     */
    secure?: boolean | null;
    /**
     * - when the cookie goes along with requests from other sites:
     * "strict" never, "lax" with top-level navigations (the browsers' own default), "none" always
     */
    samesite?: ("strict" | "lax" | "none") | null;
};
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
export declare function getCookie(name: string): string | null;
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
export declare function getCookies(...names: (string | Array<string>)[]): Record<string, string>;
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
export declare function setCookie(name: string, value?: string | null, options?: TypeDef_CookieOptions | null): string | null;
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
export declare function removeCookie(name: string, options?: TypeDef_CookieOptions | null): boolean;
//# sourceMappingURL=cookies.d.ts.map