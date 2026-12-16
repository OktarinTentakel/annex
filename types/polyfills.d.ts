// generated from source/polyfills.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Polyfills
 */
/**
 * @namespace Polyfills:polyfillFetch
 */
/**
 * Polyfills window.fetch with a simple XMLHttpRequest-based implementation adapted from "unfetch", to provide
 * basic functionality with a compatible signature while keeping the source as small as possible.
 *
 * This polyfill should cover most basic use cases, but for complex cases you might need to polyfill something more
 * complete (for example Github's implementation: https://github.com/github/fetch).
 *
 * @param {?Boolean} [force=false] - if true, replaces a possibly present native implementation with the polyfill as well
 *
 * @memberof Polyfills:polyfillFetch
 * @alias polyfillFetch
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
 * @see https://github.com/developit/unfetch
 * @example
 * polyfillFetch(true);
 */
export declare function polyfillFetch(force?: boolean | null): void;
/**
 * @namespace Polyfills:polyfillElementMatches
 */
/**
 * Adds Element.matches support, if not already present in browser. Falls back to ms or mozilla implementations
 * if necessary.
 *
 * @throws error if Element.matches is not supported
 *
 * @memberof Polyfills:polyfillElementMatches
 * @alias polyfillElementMatches
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/matches
 * @example
 * polyfillElementMatches()
 * => makes Element.prototype.matches available, if not already present
 */
export declare function polyfillElementMatches(): void;
/**
 * @namespace Polyfills:polyfillCustomEvent
 */
/**
 * Adds CustomEvent support, if not already present in browser. Falls back to manual implementation via
 * document.createEvent and event.initCustomEvent, if necessary.
 *
 * @memberof Polyfills:polyfillCustomEvent
 * @alias polyfillCustomEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent/CustomEvent
 * @example
 * polyfillCustomEvent()
 * => makes "window.CustomEvent" and "new CustomEvent()" available, if not already present
 */
export declare function polyfillCustomEvent(): false | undefined;
/**
 * @namespace Polyfills:polyfillArrayAt
 */
/**
 * Adds support for Array.prototype.at, which is a fairly recent feature, compared to most other basic array
 * operations, resulting in even modern Chrome, Firefox and Safari versions not having implemented this.
 * But adding this is quite forward, it just being general array index access with possible negative index.
 *
 * @memberof Polyfills:polyfillArrayAt
 * @alias polyfillArrayAt
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/at
 * @example
 * polyfillArrayAt()
 * => adds Array.prototype.at if not already defined
 */
export declare function polyfillArrayAt(): false | undefined;
//# sourceMappingURL=polyfills.d.ts.map