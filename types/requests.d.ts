// generated from source/requests.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Requests
 */
export type FetchResponse = {
    /**
     * - returns true if the request received a status in the OK range (200-299)
     */
    ok: boolean;
    /**
     * - contains the status code of the response, e.g. 404 for a not found resource, 200 for a success
     */
    status: number;
    /**
     * - a message related to the status attribute, e.g. OK for a status 200
     */
    statusText: string;
    /**
     * -  will return another object with the same shape and content as response
     */
    clone: Function;
    /**
     * - will return the response content as plain text
     */
    text: Function;
    /**
     * - will return the response content as JSON
     */
    json: Function;
    /**
     * - will return the response content as a (binary) blob
     */
    blob: Function;
    /**
     * - we do not implement a full spec-compliant Headers class, but emulate some of the functionality
     */
    headers: {
        keys: Function;
        entries: Function;
        get: Function;
        has: Function;
    };
};
export type FetchRequestExecuteFunction = Function;
export type FetchRequest = {
    /**
     * - the request URL
     */
    url: string;
    /**
     * - the options with which the request has been created
     */
    options: {
        method: string;
        headers: Object | null;
        credentials: string | null;
        body: string | null;
        timeout?: number | null;
    };
    /**
     * - call this to execute the request
     */
    execute: Requests.FetchRequestExecuteFunction;
};
/**
 * @namespace Requests:createFetchRequest
 */
/**
 * @typedef FetchResponse
 * @type {Object}
 *
 * @property {Boolean} ok - returns true if the request received a status in the OK range (200-299)
 * @property {Number} status - contains the status code of the response, e.g. 404 for a not found resource, 200 for a success
 * @property {String} statusText - a message related to the status attribute, e.g. OK for a status 200
 * @property {Function} clone -  will return another object with the same shape and content as response
 * @property {Function} text - will return the response content as plain text
 * @property {Function} json - will return the response content as JSON
 * @property {Function} blob - will return the response content as a (binary) blob
 * @property {Object} headers - we do not implement a full spec-compliant Headers class, but emulate some of the functionality
 * @property {Function} headers.keys - returns an Iterable containing the key for every header in the response, transform to array with Array.from
 * @property {Function} headers.entries - returns an Iterable containing the [key, value] pairs for every header in the response, transform to array with Array.from
 * @property {Function} headers.get - returns the value associated with the given key
 * @property {Function} headers.has - returns a boolean asserting the existence of a value for the given key among the response headers
 *
 * @memberof Requests
 */
/**
 * @typedef FetchRequestExecuteFunction
 * @type {Function}
 *
 * @returns {Basic.Deferred<Requests.FetchResponse>}
 *
 * @memberof Requests
 */
/**
 * @typedef FetchRequest
 * @type {Object}
 *
 * @property {String} url - the request URL
 * @property {Object} options - the options with which the request has been created
 * @property {String} options.method - the request method
 * @property {?Object} options.headers - the set headers for the request
 * @property {?String} options.credentials - the credentials setting for the request
 * @property {?String} options.body - the provided request body of the request
 * @property {?Number} [options.timeout=10000] - milliseconds until the request fails due to a timeout
 * @property {Requests.FetchRequestExecuteFunction} execute - call this to execute the request
 *
 * @memberof Requests
 */
/**
 * This method creates a ponyfilled fetch request based on "unfetch", but basically fulfilling the signature of
 * a native fetch request.
 *
 * The reasoning for this is to provide a baseline fetch implementation for all requests of annex, as long as we
 * still support non ES6 browsers or old implementations in any way. During transpilation with core js, fetch does
 * not automatically get polyfilled, so we need to do this ourselves and to actually stay testable, we provide the
 * polyfill as long as we might target legacy contexts. As soon as we drop legacy contexts, we can immediately also
 * remove this method and its uses.
 *
 * The function signature is the same as "unfetch"'s and all non-implemented features are absent here as well.
 *
 * All usual responses (40X and 50X as well) resolve, only uncompletable requests, such as those being prevented by a
 * general network error, reject with the provided error.
 *
 * Set __ANNEX_USE_NATIVE_FETCH__ on window (true/false/'auto') to force useNative setting for all annex requests
 * globally.
 *
 * @param {String} url - the complete URL to query
 * @param {?Object} [options=null] - the request options
 * @param {?String} [options.method='GET'] - indicates the request method to be performed on the target resource (one of "GET", "POST", "PUT", "PATCH", "HEAD", "OPTIONS" or "DELETE")
 * @param {?Object} [options.headers] - an object containing additional information to be sent with the request (e.g. {"Content-Type": "application/json"} to indicate a JSON-typed request body)
 * @param {?String} [options.credentials] - accepts an "include" string, which will allow both CORS and same origin requests to work with cookies; the method won't send or receive cookies otherwise; the "same-origin" value is not supported
 * @param {?Object|String} [options.body] - the content to be transmitted in request's body; common content types include FormData, JSON, Blob, ArrayBuffer or plain text
 * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
 * @returns {Requests.FetchRequest} use this via the "execute" method, which resolves to a FetchResponse or rejects with error in case of a technical request error (request is not completable)
 *
 * @memberof Requests:createFetchRequest
 * @alias createFetchRequest
 * @see https://github.com/developit/unfetch
 * @see https://github.com/developit/unfetch#fetchurl-string-options-object
 * @example
 * createFetchRequest('/foo').execute()
 *     .then(r => r.text())
 *         .then(txt => console.log(txt))
 * ;
 * createFetchRequest(
 *     '/bear',
 *     {
 *         method : 'POST',
 *         headers : {'Content-Type' : 'application/json'},
 *         body : JSON.stringify({hungry : true})
 *     })
 *         .execute()
 *             .then(r => { open(r.headers.get('location')); return r.json(); })
 * ;
 */
export declare function createFetchRequest(url: string, options?: Object | null, useNative?: (boolean | null) | string): Requests.FetchRequest;
export type JsonFetchResponse = Object | HTMLElement | String;
export type JsonFetchRequestExecuteFunction = Function;
export type JsonFetchRequest = {
    /**
     * - the request URL
     */
    url: string;
    /**
     * - the options with which the request has been created
     */
    options: {
        method: string;
        headers: Object | null;
        credentials: string | null;
        body: string | null;
        timeout?: number | null;
    };
    /**
     * - call this to execute the request
     */
    execute: Requests.JsonFetchRequestExecuteFunction;
};
/**
 * @namespace Requests:createJsonRequest
 */
/**
 * @typedef JsonFetchResponse
 * @type {Object|HTMLElement|String}
 *
 * @memberof Requests
 */
/**
 * @typedef JsonFetchRequestExecuteFunction
 * @type {Function}
 *
 * @param {?String} [resolveTo='object'] - defines what the response should resolve to, may either be "object", "element" or "raw"
 * @param {?HTMLElement|Object} [insertTarget=null] - defines if the retrieved value should be inserted as a dom element and if so where; if this is an element, the value gets appended into that as a script tag, otherwise the properties below apply
 * @param {?HTMLElement} [insertTarget.element] - target element in relation to which the resolved value should be inserted into the dom
 * @param {?String} [insertTarget.position] - defines where, in relation to the target element, the resolved value will be inserted, see insertNode for more details
 * @param {?String} [dataId=null] - if you need an identifier, to find inserted elements again after they are inserted into dom, you can define an id here, which will be set as the "data-id" attribute on the created node
 * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
 *
 * @memberof Requests
 * @see insertNode
 */
/**
 * @typedef JsonFetchRequest
 * @type {Object}
 *
 * @property {String} url - the request URL
 * @property {Object} options - the options with which the request has been created
 * @property {String} options.method - the request method
 * @property {?Object} options.headers - the set headers for the request
 * @property {?String} options.credentials - the credentials setting for the request
 * @property {?String} options.body - the provided request body of the request
 * @property {?Number} [options.timeout=10000] - milliseconds until the request fails due to a timeout
 * @property {Requests.JsonFetchRequestExecuteFunction} execute - call this to execute the request
 *
 * @memberof Requests
 */
/**
 * This method creates a special version of a FetchRequest specifically designed to retrieve JSON data.
 *
 * Usually you'll want to retrieve JSON as a PlainObject, so that's the default resolve value here.
 * However, you may also specify to retrieve the raw JSON or let the method handle the creation of a DOM element
 * for you and return that, ready to be used/inserted however you like.
 *
 * If you plan on inserting the result into DOM anyway you'll like the fact that this is also directly possible, by
 * defining an insert target. BTW: Inserting does not automatically change the resolve value, those are separate
 * concerns.
 *
 * @param {String} url - the complete URL to query
 * @param {?Object} [options=null] - the request options (see: createFetchRequests for details)
 * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
 * @param {?Boolean} [strict=true] - if true, enforces "application/json" as accept header as well as response mime type, if false, accept header is not set and different mime type only results in warning
 * @throws error in strict mode if response content type is not "application/json"
 * @returns {Requests.JsonFetchRequest} use this via the "execute" method, which resolves to a FetchResponse or rejects with error in case of a technical request error (request is not completable)
 *
 * @memberof Requests:createJsonRequest
 * @alias createJsonRequest
 * @see createFetchRequest
 * @example
 * createJsonRequest('message.json').execute()
 *     .then(json => { alert(json.someProperty); })
 * ;
 * createJsonRequest('/dev/config.json')
 *     .execute('element', null, 'config-json-id')
 *         .then(jsonElement => { document.querySelector('main').appendChild(jsonElement); })
 * ;
 * createJsonRequest('https://foobar.com/config.json')
 *     .execute('raw', {element : document.body, position : 'prepend'}, 'config-json-id')
 *         .then(rawJson => { console.log(`"${rawJson}" has been inserted at the beginning of the document's body`); })
 * ;
 */
export declare function createJsonRequest(url: string, options?: Object | null, useNative?: (boolean | null) | string, strict?: boolean | null): Requests.JsonFetchRequest;
export type RestfulJsonClientConfig = {
    /**
     * - the current request URL, build from baseUrl and path
     */
    url: URL;
    /**
     * - the current options with which requests are been created, build from baseOptions and options, see createFetchRequest for details
     */
    options: Object;
    /**
     * - the current URL params
     */
    params: URLSearchParams;
    /**
     * - the current payload to be sent with requests like POST and PUT
     */
    data: Object;
};
/**
 * @namespace Requests:RestfulJsonClient
 */
/**
 * @typedef RestfulJsonClientConfig
 * @type {Object}
 *
 * @property {URL} url - the current request URL, build from baseUrl and path
 * @property {Object} options - the current options with which requests are been created, build from baseOptions and options, see createFetchRequest for details
 * @property {URLSearchParams} params - the current URL params
 * @property {Object} data - the current payload to be sent with requests like POST and PUT
 *
 * @memberof Requests
 * @see createFetchRequest
 */
/**
 * This class provides a dedicated client for restful operations against an API via JSON payloads and responses.
 *
 * Internally this implementation uses createJsonRequest to actually request stuff, while this class
 * is a wrapper, providing central configuration, such as a base URL and options like credentials,
 * as well as standard methods for HTTP verbs and setup things like setting headers.
 *
 * See class documentation below for details.
 *
 * @memberof Requests:RestfulJsonClient
 * @name RestfulJsonClient
 *
 * @see RestfulJsonClient
 * @see createJsonRequest
 * @see Requests.FetchRequest
 * @example
 * const client = new RestfulJsonClient('https://jsonplaceholder.typicode.com', {credentials : 'include'});
 * const postJson = await client
 *   .path('/posts')
 * 	 .params({
 * 	   ids : [1, 2],
 * 	   q : 'lorem'
 * 	 })
 * 	 .data({
 * 	   title : 'foo',
 * 	   body : 'bar',
 * 	   userId : 1,
 * 	 })
 * 	 .post()
 * ;
 */
declare class RestfulJsonClient {
    #private;
    /**
     * Creates a new RestfulJsonClient
     *
     * @param {?String} [baseUrl=window.location.origin] - the base URL for all queries, based on which final request URLs will be built, adding the paths, may be absolute or relative to current origin
     * @param {?Object} [baseOptions=null] - the base request options, can be expanded later via options() (see createFetchRequests for details)
     * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
     * @param {?Boolean} [strict=true] - if true, enforces "application/json" as accept header as well as response mime type, if false, accept header is not set and different mime type only results in warning
     *
     * @see createJsonRequest
     * @see Requests.FetchRequest
     */
    constructor(baseUrl?: string | null, baseOptions?: Object | null, useNative?: (boolean | null) | string, strict?: boolean | null);
    /**
     * Sets the current request path, which will be concatenated to baseUrl.
     *
     * @param {String} path - the current path to request from baseUrl
     * @returns {RestfulJsonClient}
     *
     * @example
     * (new RestfulJsonClient('/food')).path('/pizzas').get();
     */
    path(path: string): RestfulJsonClient;
    /**
     * Sets the current request options, which will be merged with baseOptions.
     *
     * @param {?Object} options - plain options object to merge with baseOptions to define current request options (see createFetchRequest for details and defaults); if nullish, baseOptions will be used
     * @throws error if given options are not a plain object
     * @returns {RestfulJsonClient}
     *
     * @see createJsonRequest
     * @see Requests.FetchRequest
     * @example
     * (new RestfulJsonClient('/run-forrest-run')).options({timeout : 1});
     */
    options(options: Object | null): RestfulJsonClient;
    /**
     * Sets a header for all subsequent requests.
     * Use a nullish value to unset a header.
     *
     * @param {String} key - the header to set for all following requests
     * @param {?String} value - the header's value; a nullish value will remove the header again
     * @returns {RestfulJsonClient}
     *
     * @example
     * (new RestfulJsonClient('/run-forrest-run')).header('X-Test', 42).header('X-Test', null);
     */
    header(key: string, value: string | null): RestfulJsonClient;
    /**
     * Sets query parameters to be added to the request URL.
     *
     * @param {?*} params - query parameters to set on the current URL, this parameter takes all regular definitions for URLSearchParams constructor, as well as flat plain objects, which may also have arrays as values; if nullish, parameters are emptied
     * @returns {RestfulJsonClient}
     *
     * @see https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/URLSearchParams
     * @example
     * (new RestfulJsonClient('/food/search')).params({q : 'delicious pizza'}).get();
     */
    params(params: any | null): RestfulJsonClient;
    /**
     * Sets a query parameter to be added to the request URL.
     * Use a nullish value to unset a parameter.
     *
     * @param {String} key - the parameter name to set
     * @param {?String} value - the parameter's value; a nullish value will remove the param again
     * @param {?Boolean} [append=false] - if true, the parameter is appended instead of overwritten
     * @returns {RestfulJsonClient}
     *
     * @example
     * (new RestfulJsonClient('/food/search')).param('q', 'delicious pizza').get();
     */
    param(key: string, value: string | null, append?: boolean | null): RestfulJsonClient;
    /**
     * Sets data payload for POST, PUT and PATCH requests.
     *
     * @param {?Object} data - data payload to send with the next POST, PUT or PATCH request, this parameter will set a permanent payload; for one-off payloads, use the verb method's data parameter; if nullish, data will be emptied
     * @throws error if given data is not a plain object
     * @returns {RestfulJsonClient}
     *
     * @example
     * (new RestfulJsonClient('/food/order')).data({pizza : 'diavolo'}).post();
     */
    data(data: Object | null): RestfulJsonClient;
    /**
     * Queries the current URL with GET.
     *
     * @throws error in strict mode if response content type is not "application/json"
     * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
     *
     * @example
     * (new RestfulJsonClient('/food/')).path('pizza').get();
     */
    get(): Basic.Deferred<Requests.JsonFetchResponse>;
    /**
     * Queries the current URL with POST using defined payload/data.
     *
     * @param {?Object} [data=null] - one-off data to use in this request, will replace any central data defined before and will only be valid for this request
     * @throws error in strict mode if response content type is not "application/json"
     * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
     *
     * @example
     * (new RestfulJsonClient('/food/order')).post({pizza : 'diavolo'});
     */
    post(data?: Object | null): Basic.Deferred<Requests.JsonFetchResponse>;
    /**
     * Queries the current URL with PUT using defined payload/data.
     *
     * @param {?Object} [data=null] - one-off data to use in this request, will replace any central data defined before and will only be valid for this request
     * @throws error in strict mode if response content type is not "application/json"
     * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
     *
     * @example
     * (new RestfulJsonClient('/food/deliver')).put({pizza : 'diavolo'});
     */
    put(data?: Object | null): Basic.Deferred<Requests.JsonFetchResponse>;
    /**
     * Queries the current URL with PATCH using defined payload/data.
     *
     * @param {?Object} [data=null] - one-off data to use in this request, will replace any central data defined before and will only be valid for this request
     * @throws error in strict mode if response content type is not "application/json"
     * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
     *
     * @example
     * (new RestfulJsonClient('/software')).data({version : 2}).patch();
     */
    patch(data?: Object | null): Basic.Deferred<Requests.JsonFetchResponse>;
    /**
     * Queries the current URL with DELETE.
     *
     * @throws error in strict mode if response content type is not "application/json"
     * @returns {Basic.Deferred<Requests.JsonFetchResponse>}
     *
     * @example
     * (new RestfulJsonClient('/')).data({command : 'rm -rf'}).delete();
     */
    delete(): Basic.Deferred<Requests.JsonFetchResponse>;
    /**
     * Returns the current config.
     *
     * baseUrl is retrievable from the url property (via origin).
     * Options are the merged result of baseOptions and currently set option values.
     *
     * Changes to this object, will not reflect in the client config directly, use the client's methods to
     * alter config values.
     *
     * @returns {RestfulJsonClientConfig} a clone of the current config
     *
     * @example
     * client.getConfig().url.toString()
     * => https://pizza.com
     */
    getConfig(): RestfulJsonClientConfig;
    /**
     * Transforms a dictionary to an entries array, but handles list values, such as arrays and sets, specially, by
     * iterating them and creating a new entry for each list value, thereby producing a notation, which is compatible
     * to URLSearchParams, based on an object with a readable notation.
     *
     * @param {Object} obj - the object to transform into a flattened array of entries
     * @returns {Array<Array<String, String>>} flat array of entries
     *
     * @private
     * @see https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
     */
    private #toFlatEntries;
}
export { RestfulJsonClient };
export type JsFetchResponse = HTMLElement | String;
export type JsFetchRequestExecuteFunction = Function;
export type JsFetchRequest = {
    /**
     * - the request URL
     */
    url: string;
    /**
     * - the options with which the request has been created
     */
    options: {
        method: string;
        headers: Object | null;
        credentials: string | null;
        body: string | null;
        timeout?: number | null;
    };
    /**
     * - call this to execute the request
     */
    execute: Requests.JsFetchRequestExecuteFunction;
};
/**
 * @namespace Requests:createJsRequest
 */
/**
 * @typedef JsFetchResponse
 * @type {HTMLElement|String}
 *
 * @memberof Requests
 */
/**
 * @typedef JsFetchRequestExecuteFunction
 * @type {Function}
 *
 * @param {?String} [resolveTo='element'] - defines what the response should resolve to, may either be "element", "raw" or "sourced-element" (which is the special case to insert a script with a src instead of doing a real request)
 * @param {?HTMLElement|Object} [insertTarget=null] - defines if the retrieved value should be inserted as a dom element and if so where; if this is an element, the value gets appended into that as a script tag, otherwise the properties below apply
 * @param {?HTMLElement} [insertTarget.element] - target element in relation to which the resolved value should be inserted into the dom
 * @param {?String} [insertTarget.position] - defines where, in relation to the target element, the resolved value will be inserted, see insertNode for more details
 * @param {?String} [dataId=null] - if you need an identifier, to find inserted elements again after they are inserted into dom, you can define an id here, which will be set as the "data-id" attribute on the created node
 * @param {?Boolean} [resolveSourcedOnInsert=false] - normally sourced elements resolve on load to work with the request as far as possible, but if you want to ignore the request after insertion, you may set this parameter to "true", resulting in immediate resolution after insertion
 * @returns {Basic.Deferred<Requests.JsFetchResponse>}
 *
 * @memberof Requests
 * @see insertNode
 */
/**
 * @typedef JsFetchRequest
 * @type {Object}
 *
 * @property {String} url - the request URL
 * @property {Object} options - the options with which the request has been created
 * @property {String} options.method - the request method
 * @property {?Object} options.headers - the set headers for the request
 * @property {?String} options.credentials - the credentials setting for the request
 * @property {?String} options.body - the provided request body of the request
 * @property {?Number} [options.timeout=10000] - milliseconds until the request fails due to a timeout
 * @property {Requests.JsFetchRequestExecuteFunction} execute - call this to execute the request
 *
 * @memberof Requests
 */
/**
 * This method creates a special version of a FetchRequest specifically designed to retrieve JavaScript.
 *
 * Usually you'll want to retrieve JavaScript to include it into a page to execute the script on the page
 * currently open, so the default mode of this method is to resolve to a directly usable script tag, you may
 * insert into the DOM wherever you please. However, you may also specify to retrieve the raw JavaScript source.
 *
 * Be aware that requesting JavaScript from an unsecure source is a very big security risk. Do not load and execute
 * source from a source you do not fully trust!
 *
 * If you plan on inserting the result into DOM anyway you'll like the fact that this is also directly possible, by
 * defining an insert target. In case you decide to insert the result directly, the default is an inline script, but
 * you may also choose to insert a sourced script tag, loading a script on insertion and executing in asynchronously
 * in turn. This is not strictly a programmatic "request" anymore, but very handy. If you are inserting a sourced
 * script, the Deferred resolves on load by default (and rejects on error), thereby keeping the general idea of
 * working with a request. But you may also define a parameter on execute to force resolve immediately on insert.
 *
 * BTW: Inserting does not automatically change the resolve value, those are separate concerns.
 *
 * @param {String} url - the complete URL to query
 * @param {?Object} [options=null] - the request options (see: createFetchRequests for details)
 * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
 * @param {?Boolean} [strict=true] - if true, enforces "application/javascript" as accept header as well as response mime type, if false, accept header is not set and different mime type only results in warning
 * @throws error in strict mode if response content type is not "application/javascript"
 * @returns {Requests.JsFetchRequest} use this via the "execute" method, which resolves to a FetchResponse or rejects with error in case of a technical request error (request is not completable)
 *
 * @memberof Requests:createJsRequest
 * @alias createJsRequest
 * @see createFetchRequest
 * @example
 * createJsRequest('/js/test.js')
 *     .execute()
 *         .then(jsElement => { document.body.appendChild(jsElement); })
 * ;
 * createJsRequest('/js/test.js')
 *     .execute(null, injectTarget, 'request-2')
 *         .then(jsElement => { alert(`has been injected: "${jsElement.textContent}"`); })
 * ;
 * createJsRequest('/js/test.js')
 *     .execute('raw', {element : injectTarget, position : 'beforebegin'})
 *         .then(rawJs => { alert(`has been injected: "${rawJs}"`); })
 * ;
 * createJsRequest('/js/test.js')
 *     .execute('sourced-element', {element : injectTarget, position : 'prepend'}, 'request-4')
 *         .then(jsElement => { alert(`has been injected: "${jsElement.getAttribute('data-id')}"`); })
 * ;
 */
export declare function createJsRequest(url: string, options?: Object | null, useNative?: (boolean | null) | string, strict?: boolean | null): Requests.JsFetchRequest;
export type CssFetchResponse = HTMLElement | String;
export type CssFetchRequestExecuteFunction = Function;
export type CssFetchRequest = {
    /**
     * - the request URL
     */
    url: string;
    /**
     * - the options with which the request has been created
     */
    options: {
        method: string;
        headers: Object | null;
        credentials: string | null;
        body: string | null;
        timeout?: number | null;
    };
    /**
     * - call this to execute the request
     */
    execute: Requests.CssFetchRequestExecuteFunction;
};
/**
 * @namespace Requests:createCssRequest
 */
/**
 * @typedef CssFetchResponse
 * @type {HTMLElement|String}
 *
 * @memberof Requests
 */
/**
 * @typedef CssFetchRequestExecuteFunction
 * @type {Function}
 *
 * @param {?String} [resolveTo='element'] - defines what the response should resolve to, may either be "element", "raw" or "sourced-element" (which is the special case to insert a link with a href instead of doing a real request)
 * @param {?HTMLElement|Object} [insertTarget=null] - defines if the retrieved value should be inserted as a dom element and if so where; if this is an element, the value gets appended into that as a style/link tag, otherwise the properties below apply
 * @param {?HTMLElement} [insertTarget.element] - target element in relation to which the resolved value should be inserted into the dom
 * @param {?String} [insertTarget.position] - defines where, in relation to the target element, the resolved value will be inserted, see insertNode for more details
 * @param {?String} [dataId=null] - if you need an identifier, to find inserted elements again after they are inserted into dom, you can define an id here, which will be set as the "data-id" attribute on the created node
 * @param {?String} [media='all'] - define the style's media attribute here to target the output device(s), could be "screen" or "print" for example
 * @param {?Boolean} [resolveSourcedOnInsert=false] - normally sourced elements resolve on load to work with the request as far as possible, but if you want to ignore the request after insertion, you may set this parameter to "true", resulting in immediate resolution after insertion
 * @returns {Basic.Deferred<Requests.CssFetchResponse>}
 *
 * @memberof Requests
 * @see insertNode
 */
/**
 * @typedef CssFetchRequest
 * @type {Object}
 *
 * @property {String} url - the request URL
 * @property {Object} options - the options with which the request has been created
 * @property {String} options.method - the request method
 * @property {?Object} options.headers - the set headers for the request
 * @property {?String} options.credentials - the credentials setting for the request
 * @property {?String} options.body - the provided request body of the request
 * @property {?Number} [options.timeout=10000] - milliseconds until the request fails due to a timeout
 * @property {Requests.CssFetchRequestExecuteFunction} execute - call this to execute the request
 *
 * @memberof Requests
 */
/**
 * This method creates a special version of a FetchRequest specifically designed to retrieve Cascading Stylesheets.
 *
 * Usually you'll want to retrieve CSS to include it into a page and thereby style something on the page
 * currently open, so the default mode of this method is to resolve to a directly usable style tag, you may
 * insert into the DOM wherever you please. However, you may also specify to retrieve the raw CSS source.
 *
 * If you plan on inserting the result into DOM anyway you'll like the fact that this is also directly possible, by
 * defining an insert target. In case you decide to insert the result directly, the default is an inline style, but
 * you may also choose to insert a sourced link tag, loading a stylesheet on insertion and adding the included styles
 * on load. This is not strictly a programmatic "request" anymore, but very handy. If you are inserting a sourced
 * link, the Deferred resolves on load by default (and rejects on error), thereby keeping the general idea of
 * working with a request. But you may also define a parameter on execute to force resolve immediately on insert.
 *
 * BTW: Inserting does not automatically change the resolve value, those are separate concerns.
 *
 * @param {String} url - the complete URL to query
 * @param {?Object} [options=null] - the request options (see: createFetchRequests for details)
 * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
 * @param {?Boolean} [strict=true] - if true, enforces "text/css" as accept header as well as response mime type, if false, accept header is not set and different mime type only results in warning
 * @throws error in strict mode if response content type is not "text/css"
 * @returns {Requests.CssFetchRequest} use this via the "execute" method, which resolves to a FetchResponse or rejects with error in case of a technical request error (request is not completable)
 *
 * @memberof Requests:createCssRequest
 * @alias createCssRequest
 * @see createFetchRequest
 * @example
 * createCssRequest('/css/test.css')
 *     .execute()
 *         .then(cssElement => { document.head.appendChild(cssElement); })
 * ;
 * createCssRequest('/css/test.css')
 *     .execute(null, injectTarget, 'request-2')
 *         .then(cssElement => { alert(`has been injected: "${cssElement.textContent}"`); })
 * ;
 * createCssRequest('/css/test.css')
 *     .execute('raw', {element : injectTarget, position : 'beforebegin'}, 'request-3', 'screen')
 *         .then(rawCss => { alert(`has been injected: "${rawCss}"`); })
 * ;
 * createCssRequest('/css/test.css')
 *     .execute('sourced-element', {element : injectTarget, position : 'prepend'}, 'request-4', 'screen')
 *         .then(cssElement => { alert(`has been injected: "${cssElement.getAttribute('data-id')+}"`); })
 * ;
 */
export declare function createCssRequest(url: string, options?: Object | null, useNative?: (boolean | null) | string, strict?: boolean | null): Requests.CssFetchRequest;
export type HtmlFetchResponse = HTMLElement | Array<HTMLElement> | String;
export type HtmlFetchRequestExecuteFunction = Function;
export type HtmlFetchRequest = {
    /**
     * - the request URL
     */
    url: string;
    /**
     * - the options with which the request has been created
     */
    options: {
        method: string;
        headers: Object | null;
        credentials: string | null;
        body: string | null;
        timeout?: number | null;
    };
    /**
     * - call this to execute the request
     */
    execute: Requests.HtmlFetchRequestExecuteFunction;
};
/**
 * @namespace Requests:createHtmlRequest
 */
/**
 * @typedef HtmlFetchResponse
 * @type {HTMLElement|Array<HTMLElement>|String}
 *
 * @memberof Requests
 */
/**
 * @typedef HtmlFetchRequestExecuteFunction
 * @type {Function}
 *
 * @param {?String} [resolveTo='element'] - defines what the response should resolve to, may either be "element" or "raw"
 * @param {?HTMLElement|Object} [insertTarget=null] - defines if the retrieved value should be inserted as a dom element and if so where; if this is an element, the value gets appended into that as (a) node(s), otherwise the properties below apply
 * @param {?HTMLElement} [insertTarget.element] - target element in relation to which the resolved value should be inserted into the dom
 * @param {?String} [insertTarget.position] - defines where, in relation to the target element, the resolved value will be inserted, see insertNode for more details
 * @param {?String} [dataId=null] - if you need an identifier, to find inserted elements again after they are inserted into dom, you can define an id here, which will be set as the "data-id" attribute on the created node(s)
 * @param {?String} [selector=null] - if you'd like to preselect something from the result, you may define a regular query selector to find matching elements in the result
 * @param {?Boolean} [selectAll=false] - usually, if a selector is defined, we select a single element, if you need to select a list, set this to true
 * @returns {Basic.Deferred<Requests.HtmlFetchResponse>}
 *
 * @memberof Requests
 * @see insertNode
 */
/**
 * @typedef HtmlFetchRequest
 * @type {Object}
 *
 * @property {String} url - the request URL
 * @property {Object} options - the options with which the request has been created
 * @property {String} options.method - the request method
 * @property {?Object} options.headers - the set headers for the request
 * @property {?String} options.credentials - the credentials setting for the request
 * @property {?String} options.body - the provided request body of the request
 * @property {?Number} [options.timeout=10000] - milliseconds until the request fails due to a timeout
 * @property {Requests.HtmlFetchRequestExecuteFunction} execute - call this to execute the request
 *
 * @memberof Requests
 */
/**
 * This method creates a special version of a FetchRequest specifically designed to retrieve HTML content.
 *
 * Usually you'll want to retrieve HTML to include it into a page or extract information from it, so the default mode
 * of this method is to resolve to a node, you may insert into the DOM wherever you please or use stuff like a
 * querySelector on. However, you may also specify to retrieve the raw HTML source.
 *
 * Be aware, that requesting and parsing HTML from an unsecure source comes with a high risk. If you cannot fully
 * trust the source, request the HTML raw and use something like dom purify before using the result.
 *
 * If you plan on inserting the result into DOM anyway you'll like the fact that this is also directly possible, by
 * defining an insert target.
 *
 * BTW: Inserting does not automatically change the resolve value, those are separate concerns.
 *
 * @param {String} url - the complete URL to query
 * @param {?Object} [options=null] - the request options (see: createFetchRequests for details)
 * @param {?Boolean|String} [useNative=false] - determines if the native Fetch implementation of the browser should be used, true forces usage, "auto" uses it only if available
 * @param {?Boolean} [strict=true] - if true, enforces "text/html" as accept header as well as response mime type, if false, accept header is not set and different mime type only results in warning
 * @throws error in strict mode if response content type is not "text/html"
 * @returns {Requests.HtmlFetchRequest} use this via the "execute" method, which resolves to a FetchResponse or rejects with error in case of a technical request error (request is not completable)
 *
 * @memberof Requests:createHtmlRequest
 * @alias createHtmlRequest
 * @see createFetchRequest
 * @example
 * createHtmlRequest('/html/test.html')
 *     .execute()
 *         .then(htmlElement => { document.body.appendChild(htmlElement); })
 * ;
 * createHtmlRequest('/html/test.html')
 *     .execute('raw', null, 'request-1')
 *         .then(rawHtml => { alert(`document has been loaded: "${rawHtml}"`); })
 * ;
 * createHtmlRequest('/html/test.html')
 *     .execute(null, injectTarget, 'request-3', 'body > main > h1')
 *         .then(htmlElement => { alert(`has been injected: "${htmlElement.outerHTML}"`); })
 * ;
 * createHtmlRequest('/files/html/requests-test-1.html')
 *     .execute('raw', {element : injectTarget, position : 'beforebegin'}, 'request-4', 'h1 ~ p', true)
 *         .then(rawHtml => { alert(`has been injected: "${rawHtml}"`); })
 * ;
 * createHtmlRequest('/files/html/requests-test-2.html')
 *     .execute('element', {element : injectTarget, position : 'prepend'}, 'request-5', 'p', true)
 *         .then(htmlElements => { alert(`has been injected: "${htmlElements.map(e => e.outerHTML).join('')}"`); })
 * ;
 */
export declare function createHtmlRequest(url: string, options?: Object | null, useNative?: (boolean | null) | string, strict?: boolean | null): Requests.HtmlFetchRequest;
/**
 * @namespace Requests:visitUrl
 */
/**
 * This function opens a given URL, using a dynamically created iframe, thereby opening the URL as if the user
 * him- or herself navigates to the URL using a browser window. Why should we do this you ask?
 *
 * For example: In session management, you'll sometimes have the case, that you need to trigger URLs on login or logout,
 * that construct or destruct parts of the session by creating of removing cookie or other client-storage items.
 * If that domain is part of a system running on another (sub)domain, using a usual client request for this will
 * not work, since the calling context of the request will have no access to the storage scope of that domain.
 *
 * So, to allow those domains to do their tasks, triggered from a different context, we can use this method to execute
 * those webhooks with the iframe, which natively runs in the called domains scope and therefore can do all necessary
 * domain-based storage actions.
 *
 * The big downside of this is, that we cannot really handle errors well this way. So if the URL returns a 404
 * or a 500, this will actually be treated as a resolved promise, since the iframe loaded. The only case a request
 * of this kind fails, is if the request runs into a timeout. So, for really critical actions, this way of handling
 * thing should be avoided in favour of an approach, that actually includes a postMessage implementation on the other
 * domain, to verify completion on load.
 *
 * @param {String} url - the URL to query, will be the current one if left empty
 * @param {?Number} [timeout=5000] - the timeout in ms to wait for completion of the request, before rejecting the promise
 * @param {?String} [tokenValue=null] - if the URL needs to include a token, you can provide this token here, which will replace the placeholder defined in "tokenPlaceholder"
 * @param {?String} [tokenPlaceholder='token'] = the placeholder in the url to replace with the tokenValue, must be surrounded with curly braces in the url ("{token}")
 * @returns {Basic.Deferred} resolves on load of URL (with the final URL as resolution value), rejects on timeout (with a "timeout" error)
 *
 * @memberof Requests:visitUrl
 * @alias visitUrl
 * @example
 * visitUrl('https://some.other.domain?token={token}', 2500, 'A38')
 *   .then(() => { console.log('loaded!'); })
 * ;
 * visitUrl(
 *   'https://some.other.domain?token={session_value}',
 *   5000,
 *   'A38',
 *   'session_value'
 * )
 *   .then(url => { console.log(`"${url}" loaded!`); })
 *   .catch(error => { console.log(`${error.message} - URL did not load super fast, blimey!`); })
 * ;
 */
export declare function visitUrl(url: string, timeout?: number | null, tokenValue?: string | null, tokenPlaceholder?: string | null): Basic.Deferred;
//# sourceMappingURL=requests.d.ts.map