// generated from source/cookies.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Cookies
 */
export type TypeDef_CookieOptions = {
    /**
     * =null - expiry time of the cookie, either as a Date object or time in days
     */
    expires: (Date | null) | number;
    /**
     * =null - max age of the cookie in seconds
     */
    "max-age": number | null;
    /**
     * ='/' - the cookie path, setting this to "auto" or an empty string defines auto-mode,
     * which targets the current site path, which usually is the default, but we use '/' to set a cookie for whole site,
     * this being the common use-case
     */
    path: string | null;
    /**
     * =false - define if the cookie should only be transmitted via https
     * (see: https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#restrict_access_to_cookies)
     */
    secure: boolean | null;
    /**
     * =false - define this, if cookie should only be sent to servers and not be accessible
     * to JavaScript (see: https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#restrict_access_to_cookies)
     */
    httponly: boolean | null;
    /**
     * =null - define if this cookie should be included in cross-site requests,
     * may be either "strict" (will only ever transmit same-site),
     * "lax" (usual browser default, transmits same-site and top-level GET)
     * or "none" (no restrictions, will always be sent)
     */
    samesite: string | null;
};
/**
 * @namespace Cookies:getCookie
 */
/**
 * Retrieves a cookie value by name.
 *
 * Automatically decodes the value (assumes, that, if encoded, URL/percent encoding has been used).
 *
 * @param {?string|Array.<string>} [name=null] - the name of the cookie (or several names),
 *   if not set or an empty list, all available cookies are returned
 * @returns {string|null|Object.<string,string>} decoded value of the cookie, null, if no such cookie is available
 *   or a dictionary of found cookies if all or a list are being returned
 *   (if all or a list is requested and none are found, an empty object is returned)
 *
 * @memberof Cookies:getCookie
 * @alias getCookie
 * @see getCookies
 * @see setCookie
 * @see removeCookie
 * @example
 * getCookie('foobar')
 * //=> 'value'
 *
 * getCookie(['foobar', 'boofar'])
 * //=> {foobar : 'value', boofar : 'value'}
 *
 * getCookie()
 * //=> all available cookies
 */
export declare function getCookie(name?: (string | null) | Array<string>): string | null | Record<string, string>;
/**
 * @namespace Cookies:getCookies
 */
/**
 * Retrieve cookie values by name.
 *
 * If no name is provided, all available cookies are being returned.
 *
 * Automatically decodes the values (assumes that, if encoded, URL/percent encoding has been used).
 *
 * You can provide names as an array or as comma-separated parameters.
 *
 * @param {...string} names - the names of the cookies to retrieve,
 *   if empty or not set, all available cookies are returned
 * @returns {Object.<string,string>} dictionary of named values of the cookies,
 *   will be empty if none of the cookies were available
 *
 * @memberof Cookies:getCookies
 * @alias getCookies
 * @see getCookie
 * @see setCookie
 * @see removeCookie
 * @example
 * getCookies(['foobar', 'boofar'])
 * //=> {foobar : 'value', boofar : 'value'}
 *
 * getCookies('foobar', 'boofar')
 * //=> {foobar : 'value', boofar : 'value'}
 *
 * getCookie()
 * //=> all available cookies
 */
export declare function getCookies(...names: string[]): Record<string, string>;
/**
 * @namespace Cookies:setCookie
 */
/**
 * Set a cookie value (if possible) by name.
 *
 * The value will automatically be encoded.
 *
 * If you set a cookie to a nullish value, the method will try to remove the cookie with the given options.
 *
 * @param {string} name - the name of the cookie to set
 * @param {?string} [value=null] - the value of the cookie to set
 * @param {?TypeDef_CookieOptions} [options=null] - the cookie options to apply
 * @returns {string|null} returns the set cookie value if available after setting or null if cookie is not available
 *   (which would also mean, that setting the cookie did not work, or, in case of removal, that the removal worked)
 *
 * @memberof Cookies:setCookie
 * @alias setCookie
 * @see getCookie
 * @see getCookies
 * @see removeCookie
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie#write_a_new_cookie
 * @example
 * setCookie('mykittencookie', 'meow meow', {expires : 7, path : '/kittens', secure : true, samesite : 'strict'});
 */
export declare function setCookie(name: string, value?: string | null, options?: TypeDef_CookieOptions | null): string | null;
/**
 * @namespace Cookies:removeCookie
 */
/**
 * Removes a cookie (if possible) by name.
 *
 * @param {string} name - the name of the cookie to remove
 * @param {?TypeDef_CookieOptions} [options=null] - the cookie options to apply
 *   (needed for different paths/domains, for example)
 * @returns {boolean} true if cookie is not available anymore after removal, if this is false,
 *   cookie removal failed or another cookie of the same name is still available
 *
 * @memberof Cookies:removeCookie
 * @alias removeCookie
 * @see getCookie
 * @see getCookies
 * @see setCookie
 * @example
 * removeCookie('mykittencookie', {path : '/kittens'});
 */
export declare function removeCookie(name: string, options?: TypeDef_CookieOptions | null): boolean;
//# sourceMappingURL=cookies.d.ts.map