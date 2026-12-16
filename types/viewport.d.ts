// generated from source/viewport.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Viewport
 */
/**
 * A class to manage the visibility of an element in respect to the viewport.
 * A VisibilityState contains information such as if the element is currently (fully) inside the viewport and if so,
 * how many pixels are currently visible. There's a whole bunch of information to be found here, that aims to allow
 * for flexible usage in scenarios that require visibility-based effects.
 *
 * @protected
 * @memberof Viewport
 * @name VisibilityState
 * @example
 * (new VisibilityState(teaserElement, true)).visiblePixels(42);
 */
declare class VisibilityState {
    #private;
    calculateScrolled: boolean;
    calculateDistance: boolean;
    autoHandleTooLargeElements: boolean;
    /**
     * Creates a new VisibilityState object.
     *
     * @param {HTMLElement} element - the element being described by this state
     * @param {?Boolean} [calculateScrolled=false] -  defines if the state should have scroll information, not available by default due to performance impact (such as scrolledPercent); scrolled information covers the question of how far the element has been scrolled through the viewport starting with the first pixel entering and ending with the last pixel leaving
     * @param {?Boolean} [calculateDistance=false] - defines if the state should have distance information, not available by default due to performance impact (such as distanceViewports); distance information covers the question of how far away an element currently is from the viewport
     * @param {?Boolean} [autoHandleTooLargeElements=true] - defines if element, which are larger/higher than the viewport, should be automatically handled, by adding additional means to update values without an interception taking place, because no edge is inside the viewport; this has a performance impact, but beware that setting this to false, will stop updates if no edge is inside the viewport
     */
    constructor(element: HTMLElement, calculateScrolled?: boolean | null, calculateDistance?: boolean | null, autoHandleTooLargeElements?: boolean | null);
    /**
     * Gets/sets information about the element currently being in the viewport or not.
     *
     * @param {?Boolean} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"enteredviewport.visibilitystate"
     * @fires CustomEvent#"leftviewport.visibilitystate"
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Boolean} true if element is currently in the viewport by any degree
     *
     * @example
     * state.inViewport()
     * => true/false
     * state.inViewport(true)
     * => true
     */
    inViewport(value?: boolean | null): boolean;
    /**
     * Gets/sets information about the element currently being _fully_ in the viewport or not.
     *
     * @param {?Boolean} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"fullyenteredviewport.visibilitystate"
     * @fires CustomEvent#"fullyleftviewport.visibilitystate"
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Boolean} true if element is currently in the viewport completely
     *
     * @example
     * state.fullyInViewport()
     * => true/false
     * state.fullyInViewport(true)
     * => true
     */
    fullyInViewport(value?: boolean | null): boolean;
    /**
     * Gets/sets information about the element's upper bound currently being in the viewport or not.
     *
     * @param {?Boolean} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"upperboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"upperboundleftviewport.visibilitystate"
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Boolean} true if element's upper bound is currently in the viewport
     *
     * @example
     * state.upperBoundInViewport()
     * => true/false
     * state.upperBoundInViewport(true)
     * => true
     */
    upperBoundInViewport(value?: boolean | null): boolean;
    /**
     * Gets/sets information about the element's lower bound currently being in the viewport or not.
     *
     * @param {?Boolean} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"lowerboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundleftviewport.visibilitystate"
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Boolean} true if element's lower bound is currently in the viewport
     *
     * @example
     * state.lowerBoundInViewport()
     * => true/false
     * state.lowerBoundInViewport(true)
     * => true
     */
    lowerBoundInViewport(value?: boolean | null): boolean;
    /**
     * Gets/sets information about the percentage of the element currently being inside the viewport.
     *
     * @param {?Number} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"visiblepercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Number} the visible percentage between 0.00 and 100.00
     *
     * @example
     * state.visiblePercent()
     * => 0.00 ... 100.00
     * state.visiblePercent(66.6)
     * => 66.6
     */
    visiblePercent(value?: number | null): number;
    /**
     * Gets/sets information about the number of vertical pixels of the element currently being inside the viewport.
     *
     * @param {?Number} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"visiblepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Number} the visible pixels between 0 and element height
     *
     * @example
     * state.visiblePixels()
     * => 0 ... element height
     * state.visiblePixels(66)
     * => 66
     */
    visiblePixels(value?: number | null): number;
    /**
     * Gets/sets information about the percentage the element has already been scrolled through the entirety of the
     * viewport, starting with the first pixel entering from below and ending with the last pixel leaving at the top.
     *
     * @param {?Number} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"scrolledpercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Number} the percentage scrolled between 0.00 and 100.00
     *
     * @example
     * state.scrolledPercent()
     * => 0.00 ... 100.00
     * state.scrolledPercent(66.6)
     * => 66.6
     */
    scrolledPercent(value?: number | null): number;
    /**
     * Gets/sets information about the pixel distance of the element from the viewport, describing how long we still
     * need to scroll, until the first pixel hits the viewport bounds. This value may also be negative, if so, it
     * indicates distance from the top.
     *
     * @param {?Number} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"distancepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Number} the amount of pixels to scroll until the element hits the viewport bounds
     *
     * @example
     * state.distancePixels()
     * => -document height ... document height
     * state.distancePixels(66)
     * => 66
     */
    distancePixels(value?: number | null): number;
    /**
     * Gets/sets information about the distance of the element from the viewport, measured in viewport heights as a
     * floating point number, describing how long we still need to scroll, until the first pixel hits the viewport
     * bounds. This value may also be negative, if so, it indicates distance from the top.
     *
     * @param {?Number} [value=null] - the value to set, if left out or nullish, the method will just return the current value
     * @fires CustomEvent#"distanceviewports.visibilitystate" - {detail : viewportNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {Number} the amount of viewports to scroll until the element hits the viewport bounds
     *
     * @example
     * state.distanceViewports()
     * => -document height in viewports ... document height in viewports
     * state.distanceViewports(6.6)
     * => 6.6
     */
    distanceViewports(value?: number | null): number;
    /**
     * Starts the measurement of scrolledPercent for an element, which cannot be measured by just evaluating
     * interceptions (since we do not have any, if element is not intersecting a viewport edge).
     *
     * This is a feature, that should specifically be activated, since it is a CPU-intensive operation and should
     * only be used for elements, that really need this information.
     *
     * The range during which this updates should take place is: as long as the element is fully inside the viewport.
     *
     * @param {Basic.Observable} viewportHashObservable - observable, which changes on any change to the viewport, indicating that a new calculation is necessary
     * @param {Number} [targetFps=VISIBILITY_BASE_FPS] - the target amount of frames per second we are aiming for with these updates
     * @param {Boolean} [precisionUpdate=true] - since this operation is running a high-precision update to scrolledPercent anyway, we can also update the other properties as well, using the timer precision here, this is especially helpful for effects with positioning, that need razor-sharp in-sync information; set to false to save a few cpu-cycles
     * @fires CustomEvent#"scrolledpercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"upperboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"upperboundleftviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundleftviewport.visibilitystate"
     * @fires CustomEvent#"visiblepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"visiblepercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @see Basic.Observable
     * @example
     * state.startAutoScrolledPercentUpdates(new Observable('hash'), 30);
     */
    startAutoScrolledPercentUpdates(viewportHashObservable: Basic.Observable, targetFps?: number, precisionUpdate?: boolean): VisibilityState;
    /**
     * Stops the measurement of scrolledPercent for an element.
     *
     * @returns {VisibilityState} the current state
     *
     * @example
     * state.stopAutoScrolledPercentUpdates();
     */
    stopAutoScrolledPercentUpdates(): VisibilityState;
    /**
     * Starts the measurement of pixel and viewport distance for an element, which cannot be measured by just evaluating
     * interceptions (since we do not have any, if element is not intersecting a viewport edge, while off-screen).
     *
     * This is a feature, that should specifically be activated, since it is a CPU-intensive operation and should
     * only be used for elements, that really need this information.
     *
     * The range during which this updates should take place is: as long as the element is completely outside of the
     * viewport.
     *
     * @param {Basic.Observable} viewportHashObservable - observable, which changes on any change to the viewport, indicating that a new calculation is necessary
     * @param {Number} [targetFps=VISIBILITY_BASE_FPS] - the target amount of frames per second we are aiming for with these updates
     * @fires CustomEvent#"distancepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"distancepercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @see Basic.Observable
     * @example
     * state.startAutoDistanceUpdates(new Observable('hash'), 30);
     */
    startAutoDistanceUpdates(viewportHashObservable: Basic.Observable, targetFps?: number): VisibilityState;
    /**
     * Stops the measurement of pixel and viewport distance for an element.
     *
     * @returns {VisibilityState} the current state
     *
     * @example
     * state.stopAutoDistanceUpdates();
     */
    stopAutoDistanceUpdates(): VisibilityState;
    /**
     * Starts the measurement of properties for an element larger than the viewport itself, which are not measured,
     * if no intersection is taking place at the moment, because both element bounds are outside the viewport.
     * The is especially necessary, because very large elements also tend to need enormous amounts of thresholds to
     * precisely update values, which, at the end, quickly gets worse, then using a poll in that case. So, using this
     * feature keeps values precise and lets you define a reasonable granularity for all elements, no matter the size.
     *
     * This is a feature, that should specifically be activated, since it is a CPU-intensive operation and should
     * only be used for elements, that really need this information.
     *
     * The range during which this updates should take place is: the element is larger than the viewport height and
     * it is currently inside the viewport by any degree.
     *
     * @param {Basic.Observable} viewportHashObservable - observable, which changes on any change to the viewport, indicating that a new calculation is necessary
     * @param {Number} [targetFps=VISIBILITY_BASE_FPS] - the target amount of frames per second we are aiming for with these updates
     * @fires CustomEvent#"upperboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"upperboundleftviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundleftviewport.visibilitystate"
     * @fires CustomEvent#"visiblepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"visiblepercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @see Basic.Observable
     * @example
     * state.startAutoTooLargeUpdates(new Observable('hash'), 30);
     */
    startAutoTooLargeUpdates(viewportHashObservable: Basic.Observable, targetFps?: number): VisibilityState;
    /**
     * Stops the measurement of properties for an element larger than the viewport itself, which are not measured,
     * if no intersection is taking place at the moment, because both element bounds are outside the viewport.
     *
     * @returns {VisibilityState} the current state
     *
     * @example
     * state.stopAutoTooLargeUpdates();
     */
    stopAutoTooLargeUpdates(): VisibilityState;
    /**
     * Returns a JSON snapshot of the element's current visibility state.
     *
     * @returns {Object} with active, inViewport, fullyInViewport, upperBoundInViewport, lowerBoundInViewport, visiblePercent, visiblePixels and (optionally) scrolledPercent, distancePixels and distanceViewports
     *
     * @example
     * state.toJson()
     * => {
     *     active : true,
     *     inViewport : true,
     *     fullyInViewport : false,
     *     upperBoundInViewport : true,
     *     lowerBoundInViewport : false,
     *     visiblePercent : 10.11,
     *     visiblePixels : 42
     * }
     */
    toJson(): Object;
    /**
     * Triggers a named custom event of the state's element.
     * The primary reason for doing this, is to notify the DOM about visibility changes, that happened on the element.
     *
     * This method always constructs an eventname with a namespace attached after the event name, separated by a dot.
     * So, "eventname.visibilitystate" for example.
     *
     * @param {String} eventName - the name of the event
     * @param {?*} [payload=null] - payload to attach to the event's "detail" property
     * @fires CustomEvent#"eventName.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @private
     * @example
     * this.#triggerEvent('foobar', {foo : 'bar'})
     * => CustomEvent('foobar.visibilitystate', {detail : {foo : 'bar'}})
     */
    private #triggerEvent;
    /**
     * Triggers a general change event, notifying the dom about the fact, that something/anything has changed on
     * the element's visibility state.
     *
     * This event is triggered in a deferred way and not strictly synchronous to gather change events of several
     * changes in one event at the end of the change chain, the idea being, that changing five props only results in
     * one deferred change event. This means, that code, that relies on being executed synchronously at the exact moment
     * the change occurs, should use the precise property event instead.
     *
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @private
     * @example
     * this.#triggerChanged()
     * => CustomEvent('changed.visibilitystate')
     */
    private #triggerChanged;
    /**
     * Triggers standardized update events for a property change.
     * Boolean values get specific enter and leave events, since they signify something starting and ending, while
     * numbers get a general change event.
     *
     * @param {Boolean|Number} oldValue - the old value, before the change
     * @param {Boolean|Number} newValue - the new value, after the change
     * @param {String} enterEventName - the event name for something starting/becoming true or the event name for number changes
     * @param {String} leaveEventName - the event name for something ending/becoming false; optional for number values
     * @fires CustomEvent#"enterOrLeaveEventname.visibilitystate"
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @private
     * @example
     * this.#triggerUpdateEvents(42, 66.6, 'propertyupdated');
     * this.#triggerUpdateEvents(true, false, 'somethingappeared', 'somethingdisappeared');
     */
    private #triggerUpdateEvents;
    /**
     * Calculates properties on-the-fly, which might not get updated precisely in certain scenarios, such as with
     * elements larger than the viewport itself.
     *
     * @fires CustomEvent#"upperboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"upperboundleftviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundenteredviewport.visibilitystate"
     * @fires CustomEvent#"lowerboundleftviewport.visibilitystate"
     * @fires CustomEvent#"visiblepixels.visibilitystate" - {detail : pixelNumber}
     * @fires CustomEvent#"visiblepercent.visibilitystate" - {detail : percentNumber}
     * @fires CustomEvent#"changed.visibilitystate"
     * @returns {VisibilityState} the current state
     *
     * @private
     * @example
     * this.#calculatePreciseUpdate()
     */
    private #calculatePreciseUpdate;
}
/**
 * @namespace Viewport:isInViewport
 */
/**
 * Returns if the current element is visible in the window's viewport at the moment.
 *
 * @param {HTMLElement} element - the element to check
 * @param {?Boolean} [mustBeFullyInside=false] - defines if the element has to be fully enclosed in the viewport, default is false
 * @returns {Boolean} true if in viewport
 *
 * @memberof Viewport:isInViewport
 * @alias isInViewport
 * @example
 * if( isInViewport(document.querySelector('div.moving'), true) ){
 *   ...
 * }
 */
export declare function isInViewport(element: HTMLElement, mustBeFullyInside?: boolean | null): boolean;
/**
 * @namespace Viewport:scrollTo
 */
/**
 * Scrolls the viewport to the element's position (first pixel at half viewport height).
 * Does not do anything if target element is already fully in viewport, unless scrollEvenIfFullyInViewport is set to
 * true. Uses getBoundingClientRect to measure viewport check, scrolls always if missing.
 *
 * If you use this function on a window, the offset is directly used as scrollTop, so this function may also be used for
 * things like back to top buttons.
 *
 * Scrolls may be cancelled by setting cancelOnUserScroll to true, but keep in mind, that this will only work
 * with mousewheels and (maybe) touchpads on modern browsers. No keyboard or scrollbar support yet.
 * The root of the problem is that a user scroll is indistinguishable from a js-triggered scroll,
 * since both trigger the scroll event and look exactly the same. So we have to use exotic
 * and specific events like mousewheel and DOMMouseScroll. So, please, use cancelOnUserScroll only
 * as a convenience option and not as a must.
 *
 * @param {HTMLElement|Window} element - the element to scroll to or the window to scroll within
 * @param {?Number} [durationMs=1000] - duration of the scrolling animation
 * @param {?Number} [offset=0] - offset from the viewport center to apply to the end position
 * @param {?String} [easing='easeInOutCubic'] - easing function to use, can be any of Animation.EasingFunctions
 * @param {?Boolean} [scrollEvenIfFullyInViewport=false] - if true, forces method to always scroll no matter the element's position
 * @param {?Boolean} [cancelOnUserScroll=false] - if true, scrolling animation will immediately be canceled on manual user scroll, return value will not resolve in that case
 * @throws error if element is not usable or if durationMs is <= 0
 * @returns {Basic.Deferred} resolves when scroll complete, rejects if scroll fails or is cancelled
 *
 * @memberof Viewport:scrollTo
 * @alias scrollTo
 * @see EasingFunctions
 * @example
 * document.querySelector('a.jumpitem').addEventListener('click', function(){ scrollTo(document.querySelector('.jumptarget'), function(){ alert('scrolled!'); }, 500, -100, true); });
 * scrollTo(document.querySelector('.jumptarget'), function(){ alert('Not triggered if user uses mousewheel.'); }, 5000, -0, false, true);
 * scrollTo(window, null, 500, 0, false, true);
 */
export declare function scrollTo(element: HTMLElement | Window, durationMs?: number | null, offset?: number | null, easing?: string | null, scrollEvenIfFullyInViewport?: boolean | null, cancelOnUserScroll?: boolean | null): Basic.Deferred;
export type ViewportInfo = {
    /**
     * - scroll distance of the window/document in pixels to the upper bound of the viewport
     */
    scrollTop: number;
    /**
     * - either "down" or "up", depending on the last scroll movement
     */
    scrollDirection: string;
    /**
     * - either "down" or "up", depending on the last scroll movement; the user needs to scroll at least a small distance in the opposite direction for this to change, minimal changes will not change this
     */
    fuzzyScrollDirection: string;
    /**
     * - inner width of the window/viewport
     */
    width: number;
    /**
     * - inner height of the window/viewport
     */
    height: number;
    /**
     * - the viewport bound rectangle
     */
    bounds: {
        top: number;
        right: number;
        bottom: number;
        left: number;
        width: number;
        height: number;
    };
};
/**
 * @namespace Viewport:VisibilityObserver
 */
/**
 * @typedef ViewportInfo
 * @type Object
 *
 * @property {Number} scrollTop - scroll distance of the window/document in pixels to the upper bound of the viewport
 * @property {String} scrollDirection - either "down" or "up", depending on the last scroll movement
 * @property {String} fuzzyScrollDirection - either "down" or "up", depending on the last scroll movement; the user needs to scroll at least a small distance in the opposite direction for this to change, minimal changes will not change this
 * @property {Number} width - inner width of the window/viewport
 * @property {Number} height - inner height of the window/viewport
 * @property {Object} bounds - the viewport bound rectangle
 * @property {Number} bounds.top - upper bound of the viewport (typically 0)
 * @property {Number} bounds.right - right edge of the viewport (typically equals width)
 * @property {Number} bounds.bottom - bottom edge of the viewport (typically equals height)
 * @property {Number} bounds.left - left bound of the viewport (typically 0)
 * @property {Number} bounds.width - inner width of the window/viewport
 * @property {Number} bounds.height - inner height of the window/viewport
 *
 * @memberof Viewport
 */
/**
 * A class offering extended visibility information about elements in regard to their positioning to the viewport
 * (bounds). An intersection observer is nice and concise, but if you want to build scroll-based effects or control
 * lazy loading a little bit more in detail, you are out of luck, since the intersection observer does not offer much
 * to help you in these cases.
 *
 * The VisibilityObserver offers tailor-fit information to build visibility-based effects, such as "pixels visible",
 * "percent scrolled" or "distance in viewports". Additionally, the VisibilityObserver handles edge-cases like
 * elements, which are bigger than the viewport itself, which results in intersections not being recognized is bounds
 * are not visible.
 *
 * This class aims to do the heavy lifting using an IntersectionObservers, to keep CPU usage down, but cover the edge
 * cases, if needed, with polling and precise calculations. Features, that are not achievable with intersections alone,
 * are very likely opt-in features.
 *
 * In case there is no native IntersectionObserver available, this implementation falls back to a SimplePollingObserver,
 * which replaces the IntersectionObserver and brute-forces the functionality with CPU-intensive polling. This should
 * be avoided if possible, but guarantees interoperability with older ES5 environments.
 *
 * This class roughly follows the interface defined by things like MutationObserver and IntersectionObserver.
 *
 * See class documentation below for details.
 *
 * @memberof Viewport:VisibilityObserver
 * @name VisibilityObserver
 *
 * @see VisibilityObserver
 * @see VisibilityState
 * @see SimplePollingObserver
 * @example
 * (new VisibilityObserver(100, 30))
 *   .observe(element1, false, true)
 *   .observe(element2, true, true)
 *   .observe(element4, true, true)
 *   .observe(element5)
 *   .unobserve(element5)
 * ;
 * element1.addEventListener(
 *   'visiblepixels.visibilityobserver',
 *   e => { console.log(`${e.detail} vertical pixels of element1 are visible`); }
 * );
 */
declare class VisibilityObserver {
    #private;
    /**
     * Creates a new VisibilityObserver and starts the observation of elements.
     *
     * @param {?Number} [granularity=10] - the number of intersection thresholds to use for each element (see IntersectionObserver threshold documentation) -> 2: just the outer bounds - 10: 10% steps - 100: one intersection every visible percent; make sure this number fits you needs and maybe think about using multiple observers with different granularities to cover different use cases
     * @param {?Number} [targetFps=VISIBILITY_BASE_FPS] - target frames per second to target with polls (be aware, that higher values put more stress on the CPU)
     * @param {?Boolean} [forcePollingObserver=false] - set this to true, if you want to skip usage of IntersectionObserver and, instead, just use polling all the time (this is a brute-force method putting stress on the CPU, only do this for a good reason)
     *
     * @see https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver
     */
    constructor(granularity?: number | null, targetFps?: number | null, forcePollingObserver?: boolean | null);
    /**
     * Starts the observation of observed elements, which produces all visibility-related events.
     *
     * Be sure, that the observer is started before using any detail functions (these should be safe-guarded and warn
     * about the fact, that the observer is not connected).
     *
     * @param {?Number} [granularity=10] - the number of intersection thresholds to use for each element (see IntersectionObserver threshold documentation) -> 2: just the outer bounds - 10: 10% steps - 100: one intersection every visible percent; make sure this number fits you needs and maybe think about using multiple observers with different granularities to cover different use cases
     * @param {?Number} [targetFps=VISIBILITY_BASE_FPS] - target frames per second to target with polls (be aware, that higher values put more stress on the CPU)
     * @param {?Boolean} [forcePollingObserver=false] - set this to true, if you want to skip usage of IntersectionObserver and, instead, just use polling all the time (this is a brute-force method putting stress on the CPU, only do this for a good reason)
     * @returns {VisibilityObserver} the observer instance
     *
     * @see disconnect
     * @example
     * visibilityObserver.connect(100, 50);
     */
    connect(granularity?: number | null, targetFps?: number | null, forcePollingObserver?: boolean | null): VisibilityObserver;
    /**
     * Stops the observation of observed elements.
     *
     * Be sure to use this method before removing a VisibilityObserver to prevent trailing event registrations
     * and timers.
     *
     * @returns {VisibilityObserver} the observer instance
     *
     * @see connect
     * @example
     * visibilityObserver.disconnect();
     */
    disconnect(): VisibilityObserver;
    /**
     * Adds an element to the set of observed elements.
     *
     * @param {HTMLElement} element - the element to observe
     * @param {?Boolean} [calculateScrolled=false] - defines if the element should be observed in terms of scrolled distance inside the viewport (which is not possible by watching intersections alone), setting this to true adds the property "scrolledPercent" to the visibility state
     * @param {?Boolean} [calculateDistance=false] - defines if the element should be observed in terms of distance from the viewport (which is not possible by watching intersections alone), setting this to true adds the properties "distancePixels" and "distanceViewports" to the visibility state
     * @param {?Boolean} [autoHandleTooLargeElements=true] - defines if elements, that are larger than the viewport should automatically be handled differently, to keep property updates consistent, if no element bounds are in the viewport (this is CPU-intensive, but normally something you'll expect, set this to false, if you are sure, that you do not need continuous updates during scrolling)
     * @throws error if element is not an HTML element
     * @returns {VisibilityObserver} the observer instance
     *
     * @see unobserve
     * @example
     * visibilityObserver.observe(teaserElement);
     * visibilityObserver.observe(anotherTeaserElement, true, true);
     */
    observe(element: HTMLElement, calculateScrolled?: boolean | null, calculateDistance?: boolean | null, autoHandleTooLargeElements?: boolean | null): VisibilityObserver;
    /**
     * Removes an element from the set of observed elements.
     *
     * @param {HTMLElement} element - the element to unobserve
     * @returns {VisibilityObserver} the observer instance
     *
     * @see observe
     * @example
     * visibilityObserver.unobserve(teaserElement);
     */
    unobserve(element: HTMLElement): VisibilityObserver;
    /**
     * Returns information about the current state of the viewport.
     *
     * This includes dimensions as well as scroll state.
     *
     * @returns {Viewport.ViewportInfo|null} the current viewport info or null if observer is not running
     *
     * @example
     * visibilityObserver.getViewportInfo().scrollTop;
     */
    getViewportInfo(): Viewport.ViewportInfo | null;
    /**
     * Returns an Observable, which changes on every update of the viewport.
     *
     * Subscribing to this value, allows you to programmatically react to every relevant viewport change.
     *
     * @returns {Basic.Observable|null} the observable or null if observer is not running
     *
     * @see Basic.Observable
     * @example
     * visibilityObserver.getViewportObservable().subscribe(() => { console.log(visibilityObserver.getViewportInfo().scrollTop); });
     */
    getViewportObservable(): Basic.Observable | null;
    /**
     * Returns the current visibility state of an element.
     *
     * @param {HTMLElement} element - the element of which to retrieve the current visibility state
     * @returns {VisibilityState|null} the element's visibility state or null if observer is not running
     *
     * @example
     * if( visibilityObserver.getState(teaserElement).inViewport() ){ ... }
     */
    getState(element: HTMLElement): VisibilityState | null;
    /**
     * This is a guard method for public instance methods, which makes sure, that the observer is actually running,
     * automatically producing a warning, if this is not the case.
     *
     * @returns {Boolean} true if observer is running
     *
     * @private
     * @example
     * if( this.#startedSafeguard() ){ ... }
     */
    private #startedSafeguard;
    /**
     * Builds InterceptionObserver thresholds based on the currently defined granularity, by dividing the range between
     * 0.0 and 1.0 into n + 1 equally distanced values.
     *
     * E.g.: granularity=10 -> 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0
     *
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * this.#buildThresholds();
     */
    private #buildThresholds;
    /**
     * Updates the viewport info object with the latest state, based on width, height and scrollTop.
     *
     * @param {?Boolean} [onlyScroll=false] - if true, only scrolling values are updated, which prevents some reflow-relevant calls; this is primarily used to connect "scroll" event to property updates, that might actually change
     * @fires CustomEvent#"viewportchanged.visibilityobserver"
     * @returns {Viewport.ViewportInfo} the updated viewport information
     *
     * @private
     * @example
     * this.#refreshViewportInfo(true);
     */
    private #refreshViewportInfo;
    /**
     * The event handler for scroll events, updating the viewport information.
     *
     * @fires CustomEvent#"viewportchanged.visibilityobserver"
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * window.addEventListener('scroll', this.#handleScroll);
     */
    private #handleScroll;
    /**
     * The event handler for resize events, updating the viewport information.
     *
     * @fires CustomEvent#"viewportchanged.visibilityobserver"
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * window.addEventListener('resize', this.#handleResize);
     */
    private #handleResize;
    /**
     * The event handler for document mutation events, updating the viewport information.
     *
     * @fires CustomEvent#"viewportchanged.visibilityobserver"
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * new MutationObserver(this.#handleMutation);
     */
    private #handleMutation;
    /**
     * The event handler for polling events, updating the viewport information.
     *
     * @fires CustomEvent#"viewportchanged.visibilityobserver"
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * const pollTimer = window.setInterval(this.#handlePoll, 100);
     */
    private #handlePoll;
    /**
     * The event handler for intersection events, updating VisibilityStates of all involved elements.
     *
     * This is the primary method for visibility logic, containing compilation, management and updates of
     * visibility information for all observed elements.
     *
     * @param {Array<HTMLElement>} entries - all elements with intersections currently happening
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @see https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver
     * @example
     * new IntersectionObserver(this.#handleIntersections);
     */
    private #handleIntersections;
    /**
     * Dispatches a custom event on document.body, signifying a global viewport/visibility event or update.
     *
     * Every event is automatically namespaced with a dotted postfix.
     *
     * @param {String} eventName - the name of the event
     * @param {?*} [payload=null] -
     * @fires CustomEvent#"eventName.visibilityobserver"
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * this.#triggerEvent('foobar', {foo : 'bar'});
     */
    private #triggerEvent;
    /**
     * Sets up all global events, which are necessary to track viewport updates.
     *
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * this.#registerEvents();
     */
    private #registerEvents;
    /**
     * Removes all global events, which are necessary to track viewport updates.
     *
     * @returns {VisibilityObserver} the observer instance
     *
     * @private
     * @example
     * this.#registerEvents();
     */
    private #unregisterEvents;
}
export { VisibilityObserver };
/**
 * @namespace Viewport:BreakpointObserver
 */
/**
 * A class observing a defined list of breakpoints, notifying subscribers, if the breakpoint changes for whatever
 * reason (viewport resizes or device orientation changes mostly).
 *
 * See class documentation below for details.
 *
 * @memberof Viewport:BreakpointObserver
 * @name BreakpointObserver
 *
 * @see BreakpointObserver
 * @example
 * (new BreakpointObserver((to, from) => {
 *     alert(`breakpoint changed from "${from}" to "${to}"`);
 * })).observe({
 *     small : 0,
 *     medium : 768,
 *     large : 1024,
 *     xlarge : 1440
 * });
 * (new BreakpointObserver())
 *     .observe(
 *         {small : 0},
 *         ['medium', 768],
 *         [
 *             {large : 1024},
 *             ['xlarge', 1440]
 *         ]
 *     )
 *     .unobserve('xlarge')
 *     .getCurrentBreakpoint()
 * ;
 * => 'medium'
 */
declare class BreakpointObserver {
    #private;
    /**
     * Creates a new BreakpointObserver and, optionally, sets a handler for breakpoint changes.
     *
     * @param {?Function} [handler=null] - the function to call on breakpoint change, receives two parameters: newBreakpointName, oldBreakpointName (if there is no old breakpoint, the parameter will be undefined)
     * @param {?Number} [targetFps=BREAKPOINT_BASE_FPS] - the max amount of updates per second we are aiming for in the observer; since breakpoints are not changing very regularly, low FPS should be alright here for most cases
     * @throws error if handler is set, but is not a function
     */
    constructor(handler?: Function | null, targetFps?: number | null);
    /**
     * (Re)starts breakpoint observation (resetting all data and states before) and, optionally, sets a new handler.
     *
     * @param {?Function} [handler=null] - the function to call on breakpoint change, receives two parameters: newBreakpointName, oldBreakpointName (if there is no old breakpoint, the parameter will be undefined)
     * @returns {BreakpointObserver} the observer instance
     *
     * @see disconnect
     * @example
     * observer
     *     .connect((to, from) => {
     *         alert(`breakpoint changed from "${from}" to "${to}"`);
     *     })
     *     .observe(
     *         ['small', 0],
     *         ['medium', 768],
     *         ['large', 1024]
     *     )
     * ;
     */
    connect(handler?: Function | null): BreakpointObserver;
    /**
     * Stops the observation of breakpoints and resets all data and states.
     *
     * @returns {BreakpointObserver} the observer instance
     *
     * @see connect
     * @example
     * observer.disconnect().getCurrentBreakpoint();
     * => null
     */
    disconnect(): BreakpointObserver;
    /**
     * Returns either the width to a breakpoint name or the name to a breakpoint width.
     *
     * @param {String|Number} breakpoint - if a number, tries to return a corresponding breakpoint name, else we'll try to find a width to the given name
     * @returns {String|Number|null} - either a breakpoint name, a breakpoint width or null, if nothing was found
     *
     * @example
     * observer.getBreakpoint('large')
     * => 1024
     * observer.getBreakpoint(1024)
     * => 'large'
     */
    getBreakpoint(breakpoint: string | number): string | number | null;
    /**
     * Returns the currently configured breakpoints of the observer as a dictionary.
     *
     * The return value is a copy, changing values or names in this value will not change the observer's data.
     *
     * @returns {Object} the observer's configured breakpoints
     */
    getBreakpoints(): Object;
    /**
     * Returns the current breakpoint's name.
     *
     * If you need the width, use this value in .getBreakpoint().
     *
     * @returns {String} the current breakpoint's name
     *
     * @see getBreakpoint
     */
    getCurrentBreakpoint(): string;
    /**
     * Returns an observable, that notifies subscribers of breakpoint changes.
     *
     * Use this, if you need more than one handler or want a little bit more flexibility.
     *
     * This observable is read-only, setting its values will not influence breakpoint evaluation in the observer.
     *
     * @returns {Basic.Observable} the breakpoint observable
     *
     * @example
     * observer.getCurrentBreakpointObservable().subscribe((to, from) => {
     *     alert(`breakpoint changed from "${from}" to "${to}"`);
     * });
     */
    getCurrentBreakpointObservable(): Basic.Observable;
    /**
     * Adds breakpoint(s) to observe.
     *
     * @param {Object|Array|Array<Array>|Array<Object>} breakpoints - the breakpoint definition, either as a simple dictionary ({breakPointName : breakpointWidth, ...}) with 1 to n props, or as an entry array (['breakpointname', breakpointWidth]); both definitions can also be provided as a list of parameters or an array
     * @returns {BreakpointObserver} the observer instance
     *
     * @see unobserve
     * @example
     * observer.observe({
     *     small : 0,
     *     medium : 768,
     *     large : 1024,
     *     xlarge : 1440
     * });
     * observer.observe(
     *     {small : 0},
     *     ['medium', 768],
     *     [
     *         {large : 1024},
     *         ['xlarge', 1440]
     *     ]
     * );
     */
    observe(...breakpoints: Object | any[] | Array<any[]> | Array<Object>): BreakpointObserver;
    /**
     * Removes breakpoint(s) from observation.
     *
     * @param {Array<String>|Object|Array|Array<Array>|Array<Object>} breakpoints - this can either be a definition, as used in observe() or just a list of breakpoint names to remove
     * @returns {BreakpointObserver} the observer instance
     *
     * @see observe
     * @example
     * observer.unobserve('small', 'xlarge');
     * observer.unobserve(['small', 'xlarge']);
     * observer.unobserve({
     *     small : 0,
     *     xlarge : 1440
     * });
     */
    unobserve(...breakpoints: Array<string> | Object | any[] | Array<any[]> | Array<Object>): BreakpointObserver;
    /**
     * Takes an iterable list of breakpoint definitions and recursively parses this into a plain object of
     * key-value pairs, where keys are breakpoint names and values are breakpoint width integers.
     *
     * @param {Array<Array>|Array<Object>} list - the breakpoint definition lists, containing either a simple dictionaries ({breakPointName : breakpointWidth, ...}) with 1 to n props, or entry arrays (['breakpointname', breakpointWidth])
     * @param {Boolean} [acceptOnlyNames=false] - if true, will accept breakpoint names without widths and return these entries with a null width
     * @throws error if breakpoint width is not usable as an integer or width is negative
     * @returns {Object} dictionary of parsed breakpoints
     *
     * @private
     * @example
     * this.#parseBreakpointList([
     *     {small : 0},
     *     ['medium', 768],
     *     [
     *         {large : 1024},
     *         ['xlarge', 1440]
     *     ]
     * ])
     * => {
     *     small : 0,
     *     medium : 768,
     *     large : 1024,
     *     xlarge : 1440
     * }
     * this.#parseBreakpointList(['xlarge', {small : 0}, ['medium', ['large', 1024]]], true)
     * => {
     *     xlarge : null,
     *     small : 0,
     *     medium : null,
     *     large : 1024
     * }
     */
    private #parseBreakpointList;
    /**
     * Updates the current breakpoint value, based on the current breakpoint configuration in regard to the current
     * viewport width.
     *
     * @returns {BreakpointObserver} the observer instance
     *
     * @private
     * @example
     * this.#refreshCurrentBreakpoint();
     */
    private #refreshCurrentBreakpoint;
    /**
     * Event handler for resize events. Updates the current breakpoint if necessary.
     *
     * @returns {BreakpointObserver} the observer instance
     *
     * @private
     * @example
     * window.addEventListener('resize', this.#handleResize);
     */
    private #handleResize;
    /**
     * Registers all (global) events, such as the resize event, that are needed for breakpoint observation.
     *
     * Be sure to unregister trailing handlers before destructing the observer, by using disconnect().
     *
     * @returns {BreakpointObserver} the observer instance
     *
     * @private
     * @example
     * this.#registerEvents()
     */
    private #registerEvents;
    /**
     * Unregisters all (global) events, such as the resize event, to prevent trailing event handlers after destruction.
     *
     * Be sure to unregister trailing handlers before destructing the observer, by using disconnect().
     *
     * @returns {BreakpointObserver} the observer instance
     *
     * @private
     * @example
     * this.#unregisterEvents()
     */
    private #unregisterEvents;
}
export { BreakpointObserver };
//# sourceMappingURL=viewport.d.ts.map