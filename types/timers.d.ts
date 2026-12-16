// generated from source/timers.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Timers
 */
/**
 * @namespace Timers:schedule
 */
/**
 * Setup a timer for one-time execution of a callback, kills old timer if given
 * to prevent overlapping timers.
 *
 * @param {Number} ms - time in milliseconds until execution
 * @param {Function} callback - callback function to execute after ms
 * @param {?(Object|Number)} [oldTimer=null] - if set, kills the timer before setting up new one
 * @throws error if ms is negative or callback is not a function
 * @returns {Object} new timer
 *
 * @memberof Timers:schedule
 * @alias schedule
 * @see pschedule
 * @see countermand
 * @example
 * const timer = schedule(1000, function(){ alert('time for tea'); });
 * const timer = schedule(2000, function(){ alert('traffic jam, tea has to wait'); }, timer);
 */
export declare function schedule(ms: number, callback: Function, oldTimer?: (Object | number) | null): Object;
/**
 * @namespace Timers:pschedule
 */
/**
 * Setup a timer for one-time execution of a callback, kills old timer if given
 * to prevent overlapping timers.
 * This implementation uses Date.now()/Date.getTime() to improve on timer precision for long
 * running timers. The timers of this method can also be used in countermand().
 *
 * Warning: these timers are more precise than normal timer for _long_ time spans and less precise for short ones,
 * if you are dealing with times at least above 30s (or minutes and hours) this the right choice, if you look to
 * use precise timers in the second and millisecond range, definitely use schedule/loop instead!
 *
 * @param {Number} ms - time in milliseconds until execution
 * @param {Function} callback - callback function to execute after ms
 * @param {?(Object|Number)} [oldTimer=null] - if set, kills the timer before setting up new one
 * @throws error if ms is not positive or if callback is not a function
 * @returns {Object} timer (does not create new timer object if oldTimer given, but returns old one)
 *
 * @memberof Timers:pschedule
 * @alias pschedule
 * @see schedule
 * @see countermand
 * @example
 * const timer = pschedule(1000, function(){ alert('time for tea'); });
 * const timer = pschedule(2000, function(){ alert('traffic jam, tea has to wait'); }, timer);
 */
export declare function pschedule(ms: number, callback: Function, oldTimer?: (Object | number) | null): Object;
/**
 * @namespace Timers:reschedule
 */
/**
 * Alias for schedule() with more natural param-order for rescheduling.
 *
 * @param {(Object|Number)} timer - the timer to refresh/reset
 * @param {Number} ms - time in milliseconds until execution
 * @param {Function} callback - callback function to execute after ms
 * @throws error if ms is not positive or if callback is not a function
 * @returns {Object} timer (may be the original timer, if given timer is precise from pschedule or ploop)
 *
 * @memberof Timers:reschedule
 * @alias reschedule
 * @see schedule
 * @example
 * const timer = reschedule(timer, 3000, function(){ alert('taking even more time'); });
 */
export declare function reschedule(timer: (Object | number), ms: number, callback: Function): Object;
/**
 * @namespace Timers:loop
 */
/**
 * Setup a loop for repeated execution of a callback, kills old loop if wished
 * to prevent overlapping loops.
 *
 * @param {Number} ms - time in milliseconds until execution
 * @param {Function} callback - callback function to execute after ms
 * @param {?(Object|Number)} [oldLoop=null] - if set, kills the loop before setting up new one
 * @throws error if ms is not positive or if callback is not a function
 * @returns {Object} new loop
 *
 * @memberof Timers:loop
 * @alias loop
 * @see ploop
 * @see countermand
 * @example
 * const loop = loop(250, function(){ document.body.classList.add('brightred'); });
 * const loop = loop(100, function(){ document.body.classList.add('brightgreen'); }, loop);
 */
export declare function loop(ms: number, callback: Function, oldLoop?: (Object | number) | null): Object;
/**
 * @namespace Timers:ploop
 */
/**
 * Setup a loop for repeated execution of a callback, kills old loop if wished
 * to prevent overlapping loops.
 * This implementation uses Date.now()/Date.getTime() to improve on timer precision for long running loops.
 *
 * Warning: these timers are more precise than normal timer for _long_ time spans and less precise for short ones,
 * if you are dealing with times at least above 30s (or minutes and hours) this the right choice, if you look to
 * use precise timers in the second and millisecond range, definitely use schedule/loop instead!
 *
 * The loops of this method can also be used in countermand().
 * This method does not actually use intervals internally but timeouts,
 * so don't wonder if you can't find the ids in JS.
 *
 * @param {Number} ms - time in milliseconds until execution
 * @param {Function} callback - callback function to execute after ms
 * @param {?(Object|Number)} [oldLoop=null] - if set, kills the loop before setting up new one
 * @throws error if ms is not positive or if callback is not a function
 * @returns {Object} loop (if you give an old loop into the function the same reference will be returned)
 *
 * @memberof Timers:ploop
 * @alias ploop
 * @see loop
 * @see countermand
 * @example
 * const loop = ploop(250, function(){ document.body.classList.add('brightred'); });
 * const loop = ploop(100, function(){ document.body.classList.add('brightgreen'); }, loop);
 */
export declare function ploop(ms: number, callback: Function, oldLoop?: (Object | number) | null): Object;
/**
 * @namespace Timers:countermand
 */
/**
 * Cancel a timer or loop immediately.
 *
 * @param {(Object|Number)} timer - the timer or loop to end
 * @param {?Boolean} [isInterval=false] - defines if a timer or a loop is to be stopped, set in case timer is a GUID
 *
 * @memberof Timers:countermand
 * @alias countermand
 * @see schedule
 * @see pschedule
 * @see loop
 * @see ploop
 * @example
 * countermand(timer);
 * countermand(loop);
 */
export declare function countermand(timer: (Object | number), isInterval?: boolean | null): void;
/**
 * @namespace Timers:requestAnimationFrame
 */
/**
 * This is a simple streamlined, vendor-cascading version of window.requestAnimationFrame with a timeout fallback in
 * case the functionality is missing from the browser.
 *
 * @param {Function} callback - the code to execute once the browser has assigned an execution slot for it
 * @throws error if callback is not a function
 * @return {Number} either the id of the requestAnimationFrame or the internal timeout, both are cancellable via cancelAnimationFrame
 *
 * @memberof Timers:requestAnimationFrame
 * @alias requestAnimationFrame
 * @see raf
 * @see cancelAnimationFrame
 * @see caf
 * @example
 * const requestId = requestAnimationFrame(function(){ window.body.style.opacity = 0; });
 */
export declare function requestAnimationFrame(callback: Function): number;
/**
 * @namespace Timers:cancelAnimationFrame
 */
/**
 * This is a simple streamlined, vendor-cascading version of window.cancelAnimationFrame.
 *
 * @param {Number} id - either the id of the requestAnimationFrame or its timeout fallback
 *
 * @memberof Timers:cancelAnimationFrame
 * @alias cancelAnimationFrame
 * @see requestAnimationFrame
 * @see raf
 * @see caf
 * @example
 * cancelAnimationFrame(requestAnimationFrame(function(){ window.body.style.opacity = 0; }));
 */
export declare function cancelAnimationFrame(id: number): void;
/**
 * @namespace Timers:waitForRepaint
 */
/**
 * This function has the purpose to offer a safe execution slot for code depending on an up-to-date rendering state of
 * the DOM after a change to styles for example. Let's say you add a class to an element and right in the next line
 * you'll want to read a layout attribute like width or height from it. This might fail, because there is no guarantee
 * the browser actually already applied the new styles to be read from the DOM.
 *
 * To wait safely for the new DOM state this method works with two stacked requestAnimationFrame calls.
 *
 * Since requestAnimationFrame always happens _before_ a repaint, two stacked calls ensure, that there has to be a
 * repaint between them.
 *
 * @param {Function} callback - the code to execute once the browser performed a repaint
 * @throws error if callback is not a function
 * @return {Object} dictionary of ids for the inner and outer request ids, outer gets assigned right away, while inner gets assigned after first callback => {outer : 1, inner : 2}
 *
 * @memberof Timers:waitForRepaint
 * @alias waitForRepaint
 * @see requestAnimationFrame
 * @see raf
 * @example
 * element.classList.add('special-stuff');
 * waitForRepaint(function(){ alert(`the new dimensions after class change are: ${element.offsetWidth}x${element.offsetHeight}`); });
 */
export declare function waitForRepaint(callback: Function): Object;
//# sourceMappingURL=timers.d.ts.map