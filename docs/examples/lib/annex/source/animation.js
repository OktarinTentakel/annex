/**
 * ~ANIMATION~
 *
 * Easing curves for scripted animations, and CSS transitions that tell when they are done.
 *
 * @file
 **/



/**
 * @namespace Animation
 **/

const MODULE_NAME = 'Animation';



//###[ IMPORTS ]########################################################################################################

import {
	hasValue,
	isPlainObject,
	isEmpty,
	isElement,
	isSvg,
	orDefault,
	assert,
	Deferred,
} from './basic.js';
import {warn} from './logging.js';
import {schedule, countermand, waitForRepaint} from './timers.js';
import {applyStyles} from './css.js';



//###[ DATA ]###########################################################################################################

const
	// keys of the same style, a transition value given under one of them is applied under all of them
	TRANSITION_VENDOR_PROPERTIES = [
		[
			'transition-duration',
			'-webkit-transition-duration',
			'-moz-transition-duration',
			'-o-transition-duration',
		],
		[
			'transition',
			'-webkit-transition',
			'-moz-transition',
			'-o-transition',
		],
	],
	// the transition each element is waiting for, with its Deferred, its timer and how it settles when interrupted;
	// set by every call of transition, removed when that call's Deferred settles
	RUNNING_TRANSITIONS = new WeakMap()
;



//###[ HELPERS ]########################################################################################################

/**
 * Settles the transition the element is waiting for, if any, the way that transition's own call asked for:
 * rejected with an "interrupted" error or resolved with the element.
 *
 * @param {HTMLElement|SVGElement} element - the element whose running transition is interrupted
 * @private
 **/
function interruptRunningTransition(element){
	const runningTransition = RUNNING_TRANSITIONS.get(element);

	if( !hasValue(runningTransition) ) return;

	RUNNING_TRANSITIONS.delete(element);
	countermand(runningTransition.timer);

	if( runningTransition.rejectOnInterruption ){
		runningTransition.deferred.reject(Object.assign(new Error('interrupted'), {element}));
	} else {
		runningTransition.deferred.resolve(element);
	}
}



/**
 * Copies the style changes, applying a transition value given under one key under its vendor siblings as well.
 * Where several keys of a group have values, the first one in the group's order wins.
 *
 * @param {Object<string,*>} styleChanges - the style changes, never mutated
 * @returns {Object<string,*>} a copy with the transition values spread to all keys of their group
 * @private
 **/
function copyTransitionToVendorProperties(styleChanges){
	const styles = {...styleChanges};

	TRANSITION_VENDOR_PROPERTIES.forEach(properties => {
		const givenProperty = properties.find(property => hasValue(styles[property]));

		if( hasValue(givenProperty) ){
			properties.forEach(property => {
				styles[property] = styles[givenProperty];
			});
		}
	});

	return styles;
}



/**
 * Adds or removes classes given as a string of names separated by any whitespace, or as an array of such strings.
 * Empty names and nullish values are skipped.
 *
 * @param {HTMLElement|SVGElement} element - the element to change the classes of
 * @param {?(string|Array<string>)} classNames - the class names to add or remove
 * @param {('add'|'remove')} method - the classList method to apply
 * @private
 **/
function changeClasses(element, classNames, method){
	[].concat(classNames ?? [])
		.flatMap(names => `${names}`.split(/\s+/))
		.filter(name => name !== '')
		.forEach(name => {
			element.classList[method](name);
		})
	;
}



/**
 * Reads a list of computed time values ("0.3s, 1.5s") as milliseconds. Browsers compute seconds, milliseconds are
 * read all the same; unreadable values count as 0.
 *
 * @param {?string} value - the computed value of a time list property
 * @returns {Array<number>} the times in whole milliseconds, empty for an empty or missing value
 * @private
 **/
function parseTimeList(value){
	return `${value ?? ''}`
		.split(',')
		.map(time => time.trim())
		.filter(time => time !== '')
		.map(time => {
			const milliseconds = time.endsWith('ms') ? parseFloat(time) : parseFloat(time) * 1000;
			return Number.isFinite(milliseconds) ? Math.round(milliseconds) : 0;
		})
	;
}



/**
 * Computes the milliseconds until the element's last transition has ended: per transitioned property its delay plus
 * its duration, from the computed styles, where the lists of durations and delays repeat to match the list of
 * properties.
 *
 * @param {HTMLElement|SVGElement} element - the element to read the computed transition of
 * @returns {?number} the milliseconds, 0 for "transition-property: none", null if the environment computes no
 *   durations at all
 * @private
 **/
function getLongestTransitionMs(element){
	const
		styles = globalThis.getComputedStyle(element),
		durations = parseTimeList(styles.transitionDuration),
		delays = parseTimeList(styles.transitionDelay),
		properties = `${styles.transitionProperty ?? ''}`.split(',').map(property => property.trim())
	;

	if( durations.length === 0 ) return null;
	if( properties.includes('none') ) return 0;

	let longestMs = 0;
	properties.forEach((property, index) => {
		const delay = (delays.length > 0) ? delays[index % delays.length] : 0;
		longestMs = Math.max(longestMs, delay + durations[index % durations.length]);
	});

	return longestMs;
}



//###[ EXPORTS ]########################################################################################################

/**
 * @namespace Animation:EasingFunctions
 **/

/**
 * An easing: maps the progress of an animation in time to the progress of the animated value, both running from 0 at
 * the start to 1 at the end.
 *
 * @callback TypeDef_EasingFunction
 * @param {number} t - the animation's progress in time, from 0 to 1
 * @returns {number} the animated value's progress, 0 for a t of 0 and 1 for a t of 1
 *
 * @memberof Animation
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
export const EasingFunctions = {
	/**
	 * Constant speed, no easing.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	linear : t => t,
	/**
	 * Quadratic, accelerating from zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInQuad : t => t*t,
	/**
	 * Quadratic, decelerating to zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeOutQuad : t => t*(2-t),
	/**
	 * Quadratic, accelerating until halfway, then decelerating.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInOutQuad : t => t<.5 ? 2*t*t : -1+(4-2*t)*t,
	/**
	 * Cubic, accelerating from zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInCubic : t => t*t*t,
	/**
	 * Cubic, decelerating to zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeOutCubic : t => (--t)*t*t+1,
	/**
	 * Cubic, accelerating until halfway, then decelerating.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInOutCubic : t => t<.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2)+1,
	/**
	 * Quartic, accelerating from zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInQuart : t => t*t*t*t,
	/**
	 * Quartic, decelerating to zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeOutQuart : t => 1-(--t)*t*t*t,
	/**
	 * Quartic, accelerating until halfway, then decelerating.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInOutQuart : t => t<.5 ? 8*t*t*t*t : 1-8*(--t)*t*t*t,
	/**
	 * Quintic, accelerating from zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInQuint : t => t*t*t*t*t,
	/**
	 * Quintic, decelerating to zero speed.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeOutQuint : t => 1+(--t)*t*t*t*t,
	/**
	 * Quintic, accelerating until halfway, then decelerating.
	 *
	 * @type {TypeDef_EasingFunction}
	 * @memberof Animation:EasingFunctions
	 **/
	easeInOutQuint : t => t<.5 ? 16*t*t*t*t*t : 1+16*(--t)*t*t*t*t,
};



/**
 * @namespace Animation:transition
 **/

/**
 * The classes a transition removes from and adds to an element.
 *
 * @typedef {Object} TypeDef_ClassChanges
 *
 * @property {?(string|Array.<string>)} [add] - class names to add, separated by whitespace, or an array of such
 *   strings
 * @property {?(string|Array.<string>)} [remove] - class names to remove, separated by whitespace, or an array of such
 *   strings
 *
 * @memberof Animation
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
export function transition(element, classChanges=null, styleChanges=null, rejectOnInterruption=false){
	const __methodName__ = 'transition';

	classChanges = orDefault(classChanges, {});
	styleChanges = orDefault(styleChanges, {});
	rejectOnInterruption = orDefault(rejectOnInterruption, false, 'bool');

	assert(isElement(element) || isSvg(element), `${MODULE_NAME}:${__methodName__} | element is not usable`);
	assert(isPlainObject(classChanges), `${MODULE_NAME}:${__methodName__} | classChanges is not a plain object`);
	assert(isPlainObject(styleChanges), `${MODULE_NAME}:${__methodName__} | styleChanges is not a plain object`);

	// before the interruption, so styles that applyStyles refuses leave the running transition as it is
	if( !isEmpty(styleChanges) ){
		applyStyles(element, copyTransitionToVendorProperties(styleChanges));
	}

	interruptRunningTransition(element);

	// registered before anything waits, so a call that follows within the same frame interrupts this one; every
	// callback below checks it is still the element's registered transition, and does nothing once interrupted
	const runningTransition = {
		deferred : new Deferred(),
		rejectOnInterruption,
		timer : null,
	};
	RUNNING_TRANSITIONS.set(element, runningTransition);

	const fIsStillRunning = () => RUNNING_TRANSITIONS.get(element) === runningTransition;

	changeClasses(element, classChanges.remove, 'remove');
	changeClasses(element, classChanges.add, 'add');

	waitForRepaint(() => {
		if( !fIsStillRunning() ) return;

		let longestTransitionMs = getLongestTransitionMs(element);

		if( longestTransitionMs === null ){
			warn(`${MODULE_NAME}:${__methodName__} | no usable transitions on element "${element}"`);
			longestTransitionMs = 0;
		}

		runningTransition.timer = schedule(longestTransitionMs, () => {
			waitForRepaint(() => {
				if( !fIsStillRunning() ) return;

				RUNNING_TRANSITIONS.delete(element);
				runningTransition.deferred.resolve(element);
			});
		});
	});

	return runningTransition.deferred;
}
