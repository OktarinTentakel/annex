// generated from source/animation.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Animation
 */
/**
 * @namespace Animation:EasingFunctions
 */
/**
 * A collection of all basic easing functions to be used in animations.
 * All functions here take a float parameter between 0 and 1 and return a mapped value between 0 and 1.
 *
 * Taken from: https://gist.github.com/gre/1650294
 *
 * Available functions:
 * - linear
 * - easeInQuad
 * - easeOutQuad
 * - easeInOutQuad
 * - easeInCubic
 * - easeOutCubic
 * - easeInOutCubic
 * - easeInQuart
 * - easeOutQuart
 * - easeInOutQuart
 * - easeInQuint
 * - easeOutQuint
 * - easeInOutQuint
 *
 * @memberof Animation:EasingFunctions
 * @alias EasingFunctions
 * @example
 * scrollTo(window, 1000, 0, EasingFunctions.easeInOutQuint);
 */
export declare const EasingFunctions: {
    linear: (t: any) => any;
    easeInQuad: (t: any) => number;
    easeOutQuad: (t: any) => number;
    easeInOutQuad: (t: any) => number;
    easeInCubic: (t: any) => number;
    easeOutCubic: (t: any) => number;
    easeInOutCubic: (t: any) => number;
    easeInQuart: (t: any) => number;
    easeOutQuart: (t: any) => number;
    easeInOutQuart: (t: any) => number;
    easeInQuint: (t: any) => number;
    easeOutQuint: (t: any) => number;
    easeInOutQuint: (t: any) => number;
};
export type TypeDef_ClassChanges = {
    /**
     * - CSS class names to add to the element,
     * separated by whitespace or as an array
     */
    add?: (string | null) | Array<string>;
    /**
     * - CSS class names to remove from the element,
     * separated by whitespace or as an array
     */
    remove?: (string | null) | Array<string>;
};
/**
 * @namespace Animation:transition
 */
/**
 * @typedef {Object} TypeDef_ClassChanges
 *
 * @property {?string|Array.<string>} [add] - CSS class names to add to the element,
 *   separated by whitespace or as an array
 * @property {?string|Array.<string>} [remove] - CSS class names to remove from the element,
 *   separated by whitespace or as an array
 *
 * @memberof Animation
 */
/**
 * This method offers the possibility to apply CSS transitions via classes and/or styles and wait for the transition
 * to finish, which results in the resolution of a Deferred.
 *
 * In general, this method remedies the pain of having to manage transitions manually in JS, entering precise ms for
 * timers waiting on conclusion of transitions.
 *
 * The general principle of this is the parsing of transition CSS attributes, which may contain transition
 * timings (transition and transition-duration) and looks for the longest currently running transition.
 * Values are excepted as milliseconds or seconds (int or float notation).
 *
 * Why would you do this if there is something like the `animationend` event, you ask? Well, the problem is, that,
 * if the animation is interrupted or never finishes for any other reason, the event never fires. For that, there is
 * the `animationcancel` event, but that is not really robustly supported at the moment. So, in cases of complex
 * style changes, where we definitively want to have a callback when the animation has been (or would have been)
 * finished, this is still the safer option. But, for simple and small cases I'd strongly recommend using the native
 * `AnimationEvent` API.
 *
 * Calling this method successively on the same element replaces the currently running transition, normally
 * resulting in premature resolution of the Deferred and application of the newly provided changes.
 *
 * Be advised that legacy browsers like IE11 and Edge <= 18 have problems connecting interrupted transitions,
 * especially when transition-durations change during animation, resulting in skipped or choppy animations. If you
 * experience this, try to keep timings stable during animation and chain animations without overlap.
 *
 * @param {HTMLElement} element - the element to transition, by applying class and/or style changes
 * @param {?TypeDef_ClassChanges} [classChanges=null] - plain object containing class changes to apply,
 *   add classes via the "add" key, remove them via the "remove" key (add has precedence over remove);
 *   values may be standard CSS class string notation or an array of standard CSS class notations
 * @param {?Object.<string,string|number>} [styleChanges=null] - plain object containing style changes to apply
 *   (via applyStyles)
 * @param {boolean} [rejectOnInterruption=false] - if a new transition is applied using this function while
 *   a previous transition is still running the Deferred would normally be resolved before continuing,
 *   set this to true to let the Deferred reject in that case
 *   (the rejection message is "interrupted", access the element using "element)
 * @returns {Basic.Deferred<HTMLElement>} resolves on transition completion or repeated call on the same element,
 *   with the resolution value being the element, rejects on repeated call on same element if
 *   rejectOnInterruption is true (the rejection message is "interrupted", access the element using "element")
 * @throws {Error} if "element" is not an Element,
 *   "classChanges"/"styleChanges" are not PlainObjects
 *   or if transition gets interrupted and "rejectOnInterruption" is true
 *
 * @memberof Animation:transition
 * @alias transition
 * @see applyStyles
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/animationend_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/animationcancel_event
 * @example
 * transition(element, {add : 'foobar'})
 *   .then(element => transition(element, {remove : 'foobar'}))
 *   .then(() => { console.log('finished'); })
 * ;
 *
 * transition(element, null, {
 *   top : 0,
 *   left : 0,
 *   background : 'pink',
 *   transition : 'all 1500ms'
 * }).then(() => { console.log('finished'); });
 *
 * transition(element, {add : 'foobar'}, null, true)
 *   .then(() => { console.log('finished'); })
 *   .catch(error => { console.log('cancelled'); })
 * ;
 */
export declare function transition(element: HTMLElement, classChanges?: TypeDef_ClassChanges | null, styleChanges?: Record<string, string | number> | null, rejectOnInterruption?: boolean): Basic.Deferred<HTMLElement>;
//# sourceMappingURL=animation.d.ts.map