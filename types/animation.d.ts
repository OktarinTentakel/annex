// generated from source/animation.js by `make build`, edit the doc blocks there, never this file
/**
 * ~ANIMATION~
 *
 * Easing curves for scripted animations, and CSS transitions that tell when they are done.
 *
 * @file
 **/
import { Deferred } from './basic.js';
/**
 * An easing: maps the progress of an animation in time to the progress of the animated value, both running from 0 at
 * the start to 1 at the end.
 *
 * @param {number} t - the animation's progress in time, from 0 to 1
 * @returns {number} the animated value's progress, 0 for a t of 0 and 1 for a t of 1
 *
 * @memberof Animation
 **/
export type TypeDef_EasingFunction = (t: number) => number;
/**
 * @namespace Animation:EasingFunctions
 **/
/**
 * The basic easings for scripted animations: linear, and the polynomial ones of degree two to five (quad, cubic,
 * quart, quint), each accelerating from zero speed ("in"), decelerating to zero speed ("out"), or accelerating until
 * halfway, then decelerating ("inOut").
 *
 * Taken from [gre's easing functions](https://gist.github.com/gre/1650294).
 *
 * @memberof Animation:EasingFunctions
 * @alias EasingFunctions
 * @see scrollTo
 * @example
 * EasingFunctions.easeInQuad(0.5);
 * //=> 0.25
 *
 * EasingFunctions.easeInOutCubic(0.25);
 * //=> 0.0625
 *
 * // functions taking an easing by name, such as scrollTo, accept the keys
 * scrollTo(window, 1000, 0, 'easeInOutQuint');
 **/
export declare const EasingFunctions: {
    /**
     * Constant speed, no easing.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    linear: TypeDef_EasingFunction;
    /**
     * Quadratic, accelerating from zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInQuad: TypeDef_EasingFunction;
    /**
     * Quadratic, decelerating to zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeOutQuad: TypeDef_EasingFunction;
    /**
     * Quadratic, accelerating until halfway, then decelerating.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInOutQuad: TypeDef_EasingFunction;
    /**
     * Cubic, accelerating from zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInCubic: TypeDef_EasingFunction;
    /**
     * Cubic, decelerating to zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeOutCubic: TypeDef_EasingFunction;
    /**
     * Cubic, accelerating until halfway, then decelerating.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInOutCubic: TypeDef_EasingFunction;
    /**
     * Quartic, accelerating from zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInQuart: TypeDef_EasingFunction;
    /**
     * Quartic, decelerating to zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeOutQuart: TypeDef_EasingFunction;
    /**
     * Quartic, accelerating until halfway, then decelerating.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInOutQuart: TypeDef_EasingFunction;
    /**
     * Quintic, accelerating from zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInQuint: TypeDef_EasingFunction;
    /**
     * Quintic, decelerating to zero speed.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeOutQuint: TypeDef_EasingFunction;
    /**
     * Quintic, accelerating until halfway, then decelerating.
     *
     * @type {TypeDef_EasingFunction}
     * @memberof Animation:EasingFunctions
     **/
    easeInOutQuint: TypeDef_EasingFunction;
};
/**
 * The classes a transition removes from and adds to an element.
 *
 *
 * @property {?(string|Array.<string>)} [add] - class names to add, separated by whitespace, or an array of such
 *   strings
 * @property {?(string|Array.<string>)} [remove] - class names to remove, separated by whitespace, or an array of such
 *   strings
 *
 * @memberof Animation
 **/
export type TypeDef_ClassChanges = {
    /**
     * - class names to add, separated by whitespace, or an array of such
     * strings
     */
    add?: (string | Array<string>) | null;
    /**
     * - class names to remove, separated by whitespace, or an array of such
     * strings
     */
    remove?: (string | Array<string>) | null;
};
/**
 * @namespace Animation:transition
 **/
/**
 * Applies class and style changes to an element and waits for the CSS transitions they start: the returned Deferred
 * resolves with the element once the last of them has ended.
 *
 * This spares timers with durations copied from the stylesheet. Once the changes have been painted, the element's
 * computed `transition-property`, `transition-duration` and `transition-delay` tell how long each property
 * transitions, and the Deferred waits for the longest delay plus duration, then for the next repaint. Without any
 * transition, it resolves within a few frames.
 *
 * Why not wait for `transitionend`? It fires once per transitioned property, bubbles up from transitioning children,
 * and never fires for a transition that does not start, as when the value does not change, or that is interrupted.
 * Waiting for the computed timings settles exactly once, whatever happens. For a single, simple transition, the
 * native events are the leaner choice.
 *
 * Calling transition on an element while an earlier call is still waiting interrupts the earlier one: its Deferred
 * settles at once, resolving, or rejecting if that earlier call asked for it with "rejectOnInterruption", and the new
 * changes take over from the current state.
 *
 * A transition value given under one of the keys `transition`, `-webkit-transition`, `-moz-transition` and
 * `-o-transition` is applied under all of them, and likewise for `transition-duration` and its prefixed keys;
 * "styleChanges" itself stays unchanged.
 *
 * @param {HTMLElement|SVGElement} element - the HTML or SVG element to transition
 * @param {?TypeDef_ClassChanges} [classChanges=null] - the classes to remove and to add, in that order, so a class in
 *   both ends up added
 * @param {?Object.<string,string|number>} [styleChanges=null] - the styles to apply, keyed by CSS property name,
 *   through applyStyles
 * @param {boolean} [rejectOnInterruption=false] - whether the Deferred rejects instead of resolving, if a later call
 *   on the same element interrupts this transition
 * @throws {Error} if "element" is neither an HTML nor an SVG element, or "classChanges" or "styleChanges" is not a
 *   plain object
 * @returns {Deferred<HTMLElement|SVGElement>} resolves with the element once its transitions have ended, or once a later call on the same
 *   element interrupts them; with "rejectOnInterruption", an interruption rejects instead, with an Error whose message
 *   is "interrupted" and whose "element" property holds the element
 *
 * @memberof Animation:transition
 * @alias transition
 * @see applyStyles
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event
 * @example
 * transition(card, {add : 'is-open'})
 *   .then(card => transition(card, {remove : 'is-open'}))
 *   .then(() => console.log('opened and closed again'))
 * ;
 * // logs "opened and closed again", once both transitions have ended
 *
 * transition(card, null, {opacity : 0, transition : 'opacity 300ms ease 100ms'})
 *   .then(() => console.log('faded out'))
 * ;
 * // logs "faded out", once the delay of 100ms and the duration of 300ms have passed
 *
 * transition(card, {add : 'is-open'}, null, true)
 *   .then(() => console.log('opened'))
 *   .catch(error => console.log(error.message))
 * ;
 * transition(card, {remove : 'is-open'});
 * // logs "interrupted", since the second call interrupts the first
 **/
export declare function transition(element: HTMLElement | SVGElement, classChanges?: TypeDef_ClassChanges | null, styleChanges?: Record<string, string | number> | null, rejectOnInterruption?: boolean): Deferred<HTMLElement | SVGElement>;
//# sourceMappingURL=animation.d.ts.map