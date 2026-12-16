// generated from source/urls.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Urls
 */
export declare const COMMON_TOP_LEVEL_DOMAINS: string[];
/**
 * @namespace Urls:urlHref
 */
/**
 * Will return a fully qualified URL based on the given URL base string for use as a href/source-value
 * or navigation target.
 *
 * Provide a base URL or leave the URL out, to use the current URL.
 * Add GET-parameters (adding to those already present in the URL), define an anchor (or automatically get the one
 * defined in the URL).
 *
 * Provided URLs are handled with some automagic:
 * - a URL starting with "//" will receive the current page protocol
 * - a URL starting with a single "/" will be seen as relative and will be expanded to an absolute URL, based
 *   on the current URL
 * - a URL starting with "?" will be treated as a singular query string, resulting in the query being added to the
 *   current URL, replacing any present query
 * - a URL starting with "#" will be treated as a singular hash string, resulting in the hash being added to the
 *   current URL, replacing any present hash
 * - if, after all automagic applied, the URL still does not start with a http-protocol, the current page's protocol
 *   will be added
 *
 * Provided params have to be a flat plain object, with ordinal values or arrays of ordinal values on the first level.
 * Everything else will be stringified and url-encoded as is. Usually, parameters defined here add to present
 * parameters in the URL. To force-override present values, declare the param name with a "!" prefix
 * (`{'!presentparam' : 'new'}`).
 *
 * This method implements some quality-of-life improvements, that differ from the native result of `new URL().href`:
 * - `+`-encoding for whitespace is replaced with `%20`, while `+` will stay what it is, a verbatim URL-safe character
 *   with repeating keys (`tags=1&tags=2&tags=3`)
 * - empty parameters are rendered without "=". So, "?test=&foo" will be "?test&foo"
 * - `path/?` will become just `path?`
 * - `path/#` will become just `path#`
 * - trailing slashes will be removed
 * - parameters will be sorted alphabetically by keys
 *   (value order will be kept if possible, might change, when using markListParams)
 * - identical key/value pairs will be reduced to one occurrence, so `?q=a&q=a` will become `?q=a`
 *
 * @param {?String|URL} [url=null] - the base URL to use, if nullish current location is used
 * @param {?Object} [params=null] - plain object of GET-parameters to add to the url
 * @param {?String} [anchor=null] - anchor/hash to set, has precedence over URL hash
 * @param {?Boolean} [markListParams=false] - if true, params with more than one value will be marked with "[]" preceding the param name
 * @param {?Boolean} [keepEncodedUrlSafeChars=false] - if true, encoded chars, which are URL-safe, are kept encoded, instead of being returned raw
 * @throws error if url is not usable
 * @returns {String} the created URL including parameters and anchor
 *
 * @memberof Urls:urlHref
 * @alias urlHref
 * @example
 * buildUrl('https://test.com', {search : 'kittens', order : 'asc'}, 'fluffykittens');
 * => 'https://test.com?search=kittens&order=asc#fluffykittens'
 * buildUrl(null, {order : 'desc'});
 * => 'https://current.url?order=desc'
 */
export declare function urlHref(url?: (string | null) | URL, params?: Object | null, anchor?: string | null, markListParams?: boolean | null, keepEncodedUrlSafeChars?: boolean | null): string;
/**
 * @namespace Urls:urlParameter
 */
/**
 * Searches for and returns parameters embedded in the provided url containing a query string
 * (make sure all values are url encoded).
 *
 * You may also just provide the query string.
 *
 * Returns a single parameter's value if a parameter name is given, otherwise returns dictionary with all parameters
 * as keys and the associated parameter value.
 *
 * If a parameter has more than one value the values are returned as an array, whether being requested by name
 * or in the dictionary containing all params.
 *
 * If a parameter is set, but has no defined value (name present, but no = before next param)
 * the value is returned as boolean true.
 *
 * @param {?String|URL} [url=null] - the url containing the parameter string, will use current URL if nullish
 * @param {?String} [parameter=null] - the name of the parameter to extract
 * @throws error if given url is not usable
 * @returns {null|true|String|Array|Object} null in case the parameter doesn't exist, true in case it exists but has no value, a string in case the parameter has one value, or an array of values, or a dictionary object of all available parameters with corresponding values
 *
 * @memberof Urls:urlParameter
 * @alias urlParameter
 * @see urlHref
 * @example
 * const hasKittens = urlParameter('//foobar.com/bar?has_kittens', 'has_kittens');
 * => true
 * const hasDoggies = urlParameter('has_doggies=yes&has_doggies', 'has_doggies');
 * => ['yes', true]
 * const allTheData = urlParameter('?foo=foo&bar=bar&bar=barbar&bar');
 * => {foo : 'foo', bar : ['bar', 'barbar', true]}
 */
export declare function urlParameter(url?: (string | null) | URL, parameter?: string | null): null | true | string | any[] | Object;
/**
 * @namespace Urls:urlParameters
 */
/**
 * Searches for and returns parameters embedded in provided url with a parameter string.
 *
 * Semantic shortcut version of urlParameter without any given parameter.
 *
 * @param {?String|URL} [url=null] - the url containing the parameter string, will use current URL if nullish
 * @throws error if given url is not usable
 * @returns {Object|null} dictionary object of all parameters or null if url has no parameters
 *
 * @memberof Urls:urlParameters
 * @alias urlParameters
 * @see urlParameter
 * @example
 * const allParams = urlParameters('http://www.foobar.com?foo=foo&bar=bar&bar=barbar&bar');
 * => {foo : 'foo', bar : ['bar', 'barbar', true]}
 */
export declare function urlParameters(url?: (string | null) | URL): Object | null;
/**
 * @namespace Urls:urlAnchor
 */
/**
 * Returns the currently set URL-Anchor on given URL.
 *
 * Theoretically, this function also works with any other string containing a hash (as long as there is "#" included),
 * since this implementation does not lean on "new URL()", but is a simple string operation.
 *
 * In comparison to "location.hash", this function actually decodes the hash automatically.
 *
 * @param {?String|URL} [url=null] - the url, in which to search for a hash, uses current url if nullish
 * @param {?Boolean} [withCaret=false] - defines if the returned anchor value should contain leading "#"
 * @throws error if given url is not usable
 * @returns {String|null} current anchor value or null if no anchor was found
 *
 * @memberof Urls:urlAnchor
 * @alias urlAnchor
 * @example
 * const anchorWithoutCaret = urlAnchor('https://foobar.com#test');
 * => 'test'
 * const hrefAnchorWithCaret = urlAnchor(linkElement.getAttribute('href'), true);
 * => '#test'
 * const decodedAnchorFromLocation = urlAnchor(window.location.hash);
 */
export declare function urlAnchor(url?: (string | null) | URL, withCaret?: boolean | null): string | null;
/**
 * @namespace Urls:addNextParameter
 */
/**
 * Adds a "next"-parameter to a given URL. If there is already a parameter of that name, it will be replaced.
 *
 * A "next"-parameter is usually used to relay a second URL, which should be redirected to after something happens,
 * such as a login or another (possibly automatic) action.
 *
 * @param {?String} [url=''] - the URL to add the next parameter to, if left empty, will be "", which is synonymous with the current URL
 * @param {?String} [next=''] - the next URL to add as parameter to the given URL (will automatically be URL-encoded)
 * @param {?String} [paramName='next'] - the name of the next parameter
 * @param {?Boolean} [assertSameBaseDomain=false] - if true, url and next must have the same base domain (ignoring subdomains), to prevent injections
 * @param {?Array<String>} [additionalTopLevelDomains=null] - this function uses a list of common TLDs (if assertSameBaseDomain is true), if yours is missing, you may provide it, using this parameter
 * @throws error if url or next are not usable URLs
 * @throws error if assertBaseDomain is true an the base domains of url and next differ
 * @returns {String} the transformed URL with the added next parameter
 *
 * @memberof Urls:addNextParameter
 * @alias addNextParameter
 * @see urlHref
 * @example
 * addNextParameter('https://foobar.com', 'https://foo.bar', 'redirect');
 * => 'https://foobar.com?redirect=https%3A%2F%2Ffoo.bar'
 * addNextParameter('https://foobar.com?next=https%3A%2F%2Ffoo.bar', 'https://kittens.com');
 * => 'https://foobar.com?next=https%3A%2F%2Fkittens.com'
 */
export declare function addNextParameter(url?: string | null, next?: string | null, paramName?: string | null, assertSameBaseDomain?: boolean | null, additionalTopLevelDomains?: Array<string> | null): string;
/**
 * @namespace Urls:addCacheBuster
 */
/**
 * Adds a cache busting parameter to a given URL. If there is already a parameter of that name, it will be replaced.
 * This prevents legacy browsers from caching requests by changing the request URL dynamically, based on current time.
 *
 * @param {?String|URL} [url=null] - the URL to add the cache busting parameter to, if nullish, the current URL will be used
 * @param {?String} [paramName='_'] - the name of the cache busting parameter
 * @throws error if url is not a usable URL
 * @returns {String} the transformed URL with the added cache busting parameter
 *
 * @memberof Urls:addCacheBuster
 * @alias addCacheBuster
 * @see urlHref
 * @example
 * addCacheBuster('https://foobar.com');
 * => 'https://foobar.com?_=1648121948009'
 * addCacheBuster('https://foobar.com?next=https%3A%2F%2Ffoo.bar', 'nocache');
 * => 'https://foobar.com?next=https%3A%2F%2Ffoo.bar&nocache=1648121948009'
 */
export declare function addCacheBuster(url?: (string | null) | URL, paramName?: string | null): string;
/**
 * @namespace Urls:evaluateBaseDomain
 */
/**
 * Walks a domain string (e.g. foobar.barfoo.co.uk) backwards, separated by dots, skips over all top level
 * domains it finds and includes the first non-TLD value to retrieve the base domain without any subdomains
 * (e.g. barfoo.co.uk).
 *
 * This is not completely fool-proof in case of very exotic TLDs, but quite robust in most cases.
 *
 * This method is particularly helpful if you want to set a domain cookie while being on a subdomain.
 *
 * @param {String} domain - the domain string (hostname), which should be evaluated; you may also provide a full, parsable URL, from which to extract the hostname
 * @param {?Array<String>} [additionalTopLevelDomains=null] - this function uses a list of common TLDs, if yours is missing, you may provide it, using this parameter
 * @returns {String} the evaluated base domain string
 *
 * @memberof Urls:evaluateBaseDomain
 * @alias evaluateBaseDomain
 * @example
 * evaluateBaseDomain('foobar.barfoo.co.uk');
 * => 'barfoo.co.uk'
 * evaluateBaseDomain('https://foobar.barfoo.co.uk/?foo=bar');
 * => 'barfoo.co.uk'
 */
export declare function evaluateBaseDomain(domain: string, additionalTopLevelDomains?: Array<string> | null): string;
/**
 * @namespace Urls:Urison
 */
/**
 * A class, which (re)implements the "Rison" standard of en- and decoding JSON structures to and from URL-safe strings,
 * which can be used as parameter or hash values, while staying readable and avoiding characters, which are not meant
 * to be used inside a URL.
 *
 * This is a renamed reimplementation of ES5 Rison, which has not gotten an update for years and should be fully
 * compatible with other available parsers for that standard.
 *
 * The basic idea is this:
 * We have some kind of complex data structure we want to serialize to a URL, to represent a current search and filter
 * setup for example. This structure should also be retrievable easily after a reload, to be able to use that config
 * as a starting point again for the page's search and filter widgets. A big plus here would be readability, which,
 * for instance, gets lost, if we just were to url-encode JSON as-is.
 *
 * This class provides the means to en- and decode JSON structures for usage in URLs. Additionally, it provides methods
 * to explicitly work with objects and array, for the en- and decoding process, removing the necessity to include
 * brackets into the result, making the string even leaner.
 *
 * See class documentation below for details.
 *
 * @memberof Urls:Urison
 * @name Urison
 *
 * @see Urison
 * @see https://github.com/Nanonid/rison
 * @example
 * (new Urison()).encode({key1 : 'value', key2 : true, key3 : [false, 42, null]})
 * => '(key1:value,key2:!t,key3:!(!f,42,!n))'
 * (new Urison()).decode('(key1:value,key2:!t,key3:!(!f,42,!n))')
 * => {key1 : 'value', key2 : true, key3 : [false, 42, null]}
 * (new Urison()).encodeObject({key1 : 'value', key2 : true, key3 : [false, 42, null]})
 * => 'key1:value,key2:!t,key3:!(!f,42,!n)'
 * (new Urison()).decodeObject('key1:value,key2:!t,key3:!(!f,42,!n)')
 * => {key1 : 'value', key2 : true, key3 : [false, 42, null]}
 * (new Urison()).encodeArray([false, 42, null])
 * => '!f,42,!n'
 * (new Urison()).decodeArray('!f,42,!n')
 * => [false, 42, null]
 */
declare class Urison {
    #private;
    /**
     * Creates a new Urison en- and decoder.
     *
     * @param {Boolean} [autoEscape=true] - if true, all keys and values are automatically uri-encoded and decoded if necessary, set this to false to keep values as is
     */
    constructor(autoEscape?: boolean);
    /**
     * Encodes a JSON value to a Rison string.
     *
     * @param {Array|Object|String|Number|Boolean|null} value - the value to encode
     * @throws error if encoding fails or value is not usable JSON
     * @returns {String|undefined} the encoded Rison string or undefined if value cannot be encoded
     *
     * @example
     * (new Urison()).encode({key1 : 'value', key2 : true, key3 : [false, 42, null]})
     * => '(key1:value,key2:!t,key3:!(!f,42,!n))'
     */
    encode(value: any[] | Object | string | number | boolean | null): string | undefined;
    /**
     * Encodes a JSON value to a Rison string.
     *
     * @param {Object} value - the object to encode
     * @returns {String|undefined} the encoded Rison string or undefined if value cannot be encoded
     * @throws error if value is not an object
     *
     * @example
     * (new Urison()).encodeObject({key1 : 'value', key2 : true, key3 : [false, 42, null]})
     * => 'key1:value,key2:!t,key3:!(!f,42,!n)'
     */
    encodeObject(value: Object): string | undefined;
    /**
     * Encodes a JSON array to a Rison string.
     *
     * @param {Array} value - the array to encode
     * @returns {String|undefined} the encoded Rison string or undefined if value cannot be encoded
     * @throws error if value is not an array
     *
     * @example
     * (new Urison()).encodeArray([false, 42, null])
     * => '!f,42,!n'
     */
    encodeArray(value: any[]): string | undefined;
    /**
     * Decodes a Rison string to a JSON value.
     *
     * @param {String} risonString - the Rison string to decode
     * @returns {Object|Array|String|Number|Boolean|null} the decoded JSON value
     * @throws error if decoding fails
     *
     * @example
     * (new Urison()).decode('(key1:value,key2:!t,key3:!(!f,42,!n))')
     * => {key1 : 'value', key2 : true, key3 : [false, 42, null]}
     */
    decode(risonString: string): Object | any[] | string | number | boolean | null;
    /**
     * Decodes a shortened Rison object string to a JSON object.
     *
     * @param {String} risonString - the Rison object string to decode
     * @returns {Object} the decoded JSON object
     * @throws error if decoding fails
     *
     * @example
     * (new Urison()).decodeObject('key1:value,key2:!t,key3:!(!f,42,!n)')
     * => {key1 : 'value', key2 : true, key3 : [false, 42, null]}
     */
    decodeObject(risonString: string): Object;
    /**
     * Decodes a shortened Rison array string to a JSON array.
     *
     * @param {String} risonString - the Rison array string to decode
     * @returns {Array} the decoded JSON array
     * @throws error if decoding fails
     *
     * @example
     * (new Urison()).decodeArray('!f,42,!n')
     * => [false, 42, null]
     */
    decodeArray(risonString: string): any[];
    /**
     * URI-Escapes a value, if necessary, according to the rules of Rison, which is a little bit
     * more lax than native uri encoding (allows [,:@$/+]).
     *
     * This method has one difference to the reference implementation:
     * We do _not_ encode whitespace as "+", but as "%20". This is done, because "+"-encoding is not
     * compatible with `decodeURIComponent` and makes working with URL-encoded values manually painful.
     * So here, "+" is just a normal, allowed URL-safe character and whitespace becomes "%20".
     * Since `encode_uri` was never automatically applied in Rison, this should not break anything.
     *
     * @param {String} value - the value to escape problematic chars in
     * @returns {String} uri-encoded string
     *
     * @example
     * (new Urison()).escape('abc,:@')
     * => 'abc%2C%3A%40'
     */
    escape(value: string): string;
}
export { Urison };
//# sourceMappingURL=urls.d.ts.map