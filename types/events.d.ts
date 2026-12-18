// generated from source/events.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Events
 */
export declare const EVENT_MAP: Map<any, any>, POST_MESSAGE_MAP: Map<any, any>;
/**
 * @namespace Events:on
 */
/**
 * Registers (an) event listener(s) to (a) valid EventTarget(s) (most likely (a) DOM-element(s)).
 *
 * This method is inspired by jQuery and cash, though not identical.
 * You may define one or more targets as well as one or more events to register a handler to, by either providing single
 * arguments or arrays. You may also, additionally, namespace events, like in jQuery/cash, by adding it after the event
 * name, separated by a dot ('click.namespace').
 *
 * This method returns a remover function, which removes all event registrations done by this method call.
 * So, in essence, calling that function, removes exactly, what was added, in a single call.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to register event handlers on
 * @param {String|Array<String>} events - the event name(s) to listen to, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {Function} handler - the callback to execute if the event(s) defined in events are being received on target
 * @param {?Object|Boolean} [options=null] - event listener options according to "addEventListener"-syntax, will be ignored, if browser does not support this, if boolean, will be used as "useCapture", the same will happen if options are not supported, but you defined "{capture : true}", "{once : true}" will not be applied directly to the listener, but will, instead, set the "once"-parameter to true (otherwise delegated listeners would self-destroy immediately on any check)
 * @param {?Boolean} [once=false] - defines if the handler should only execute once, after which it self-destroys automatically, this will automatically be enabled, if you set options.once to true
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Function} remover function, which removes all handlers again, added by the current execution
 *
 * @memberof Events:on
 * @alias on
 * @see off
 * @see once
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener?retiredLocale=de#syntax
 * @example
 * on(linkElement, 'click', e => {	e.stopPropagation(); });
 * on(someElementWithCustomEvents, 'crash.test', () => { alert('crashed!'); });
 * on([ancestorElement, 'a'], 'click', e => { e.target.classList.add('clicked'); });
 * on(buttonElement, 'click', () => { console.log('click twice, but I'll just print once); }, {passive : true, once : true});
 * on([ancestorElement, '.btn[data-foobar="test"]'], 'click', () => { console.log('I'll just fire once); }, null, true);
 * on(document.body, 'click', e => { console.log(`oh, a bubbled event, let's see what has been clicked: "${e.target}"`); });
 * on([foo, foo, 'button', bar], ['mousedown', 'touchstart'], e => { e.target.classList.add('interaction-start'); });
 */
export declare function on(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, handler: Function, options?: (Object | null) | boolean, once?: boolean | null): Function;
/**
 * @namespace Events:once
 */
/**
 * Registers (an) event listener(s) to (a) valid EventTarget(s) (most likely (a) DOM-element(s)).
 *
 * This version automatically removes the handler, after it has fired once.
 *
 * This method is inspired by jQuery and cash, though not identical.
 * You may define one or more targets as well as one or more events to register a handler to, by either providing single
 * arguments or arrays. You may also, additionally, namespace events, like in jQuery/cash, by adding it after the event
 * name, separated by a dot ('click.namespace').
 *
 * This method returns a remover function, which removes all event registrations done by this method call.
 * So, in essence, calling that function, removes exactly, what was added, in a single call.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to register event handlers on
 * @param {String|Array<String>} events - the event name(s) to listen to, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {Function} handler - the callback to execute if the event(s) defined in events are being received on target
 * @param {?Object|Boolean} [options=null] - event listener options according to "addEventListener"-syntax, will be ignored, if browser does not support this, if boolean, will be used as "useCapture", the same will happen if options are not supported, but you defined "{capture : true}", "{once : true}" makes no sense in this case, because the behaviour will automatically be applied anyway
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Function} remover function, which removes all handlers again, added by the current execution
 *
 * @memberof Events:once
 * @alias once
 * @see on
 * @see off
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener?retiredLocale=de#syntax
 * @example
 * once(linkElement, 'click', e => {	e.stopPropagation(); });
 * once(someElementWithCustomEvents, 'crash.test', () => { alert('crashed!'); });
 * once([ancestorElement, 'a'], 'click', e => { e.target.classList.add('clicked'); });
 * once(buttonElement, 'click', () => { console.log('click twice, but I'll just print once); }, {passive : true});
 * once([ancestorElement, '.btn[data-foobar="test"]'], 'click', () => { console.log('I'll just fire once); });
 * once(document.body, 'click', e => { console.log(`oh, a bubbled event, let's see what has been clicked: "${e.target}"`); });
 * once([foo, foo, 'button', bar], ['mousedown', 'touchstart'], e => { e.target.classList.add('interaction-start'); });
 */
export declare function once(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, handler: Function, options?: (Object | null) | boolean): Function;
/**
 * @namespace Events:off
 */
/**
 * Removes (a), previously defined, event listener(s) on (a) valid EventTarget(s) (most likely (a) DOM-element(s)).
 *
 * The definition of targets and events works exactly as in "on" and "once", the only difference being, that the handler
 * is optional in this case, which results in the removal of all handlers, without targeting a specific one.
 *
 * To specifically target handlers without a namespace, please use the namespace-string "__default".
 *
 * This function does _not_ differentiate between removal of capture/non-capture events, but always removes both.
 *
 * If you try to remove event handlers not previously created with `on` (and therefore there are no fitting target
 * entries in the EVENT_MAP), the function will fall back to native `removeEventListener`
 * (if `tryNativeRemoval` is true), but in that case, a handler has to be defined and the return value will not
 * increment, since we do not know if the removal really worked.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to remove event handlers from
 * @param {String|Array<String>} events - the event name(s) to remove, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {?Function} [handler=null] - a specific callback function to remove
 * @param {?Boolean} [tryNativeRemoval=true] - if a target is not part of the EVENT_MAP native removeEventListener is used as a fallback if this is true (handler needs to be set in that case)
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case a defined handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of handlers actually removed by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:off
 * @alias off
 * @see on
 * @see once
 * @example
 * off(buttonElement, 'click');
 * off(bar, '*.__default');
 * off(customEventElement, 'crash');
 * off([ancestorElement, 'a'], 'click');
 * off([ancestorElement, '.btn[data-foobar="test"]'], '*.delegated', fSpecificHandler);
 * off(linkElement, '*', fSpecificHandler);
 * off(customEventElement, ['*.test', '*.site']);
 * off([ancestorElement, 'a', ancestorElement, '.btn[data-foobar="test"]'], '*.*', fSpecificHandler);
 * off(buttonElement, '*.*');
 */
export declare function off(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, handler?: Function | null, tryNativeRemoval?: boolean | null): number;
/**
 * @namespace Events:pause
 */
/**
 * Pauses (a), previously defined, event listener(s), without actually removing anything. Subsequent executions
 * of the handler will not fire, while the handler is paused, which also means, that paused handlers, set up to only
 * fire once, will not self-destroy while being paused.
 *
 * The definition of targets and events works exactly as in "on" and "once", the only difference being, that the handler
 * is optional in this case, which results in the pausing of all handlers, without targeting a specific one.
 *
 * To specifically target handlers without a namespace, please use the namespace-string "__default".
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to pause event handlers on
 * @param {String|Array<String>} events - the event name(s) to pause, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {?Function} [handler=null] - a specific callback function to pause
 * @param {?Boolean} [paused=true] - defines if the matched handlers are being paused or resumed
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case a defined handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of handlers actually paused by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:pause
 * @alias pause
 * @see on
 * @see resume
 * @example
 * pause(buttonElement, 'click');
 * pause(linkElement, '*.__default');
 * pause(customEventElement, 'crash');
 * pause([ancestorElement, 'a'], 'click');
 * pause([ancestorElement, '.btn[data-foobar="test"]'], '*.delegated', fSpecificHandler);
 */
export declare function pause(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, handler?: Function | null, paused?: boolean | null): number;
/**
 * @namespace Events:resume
 */
/**
 * Resumes (a), previously paused, event listener(s). Subsequent executions of the handler will fire again.
 *
 * The definition of targets and events works exactly as in "on" and "once", the only difference being, that the handler
 * is optional in this case, which results in the un-pausing of all handlers, without targeting a specific one.
 *
 * To specifically target handlers without a namespace, please use the namespace-string "__default".
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to resume event handlers on
 * @param {String|Array<String>} events - the event name(s) to resume, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {?Function} [handler=null] - a specific callback function to resume
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case a defined handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of handlers actually resumed by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:resume
 * @alias resume
 * @see on
 * @see pause
 * @example
 * resume(linkElement, '*', fSpecificHandler);
 * resume(customEventElement, ['*.test', '*.site']);
 * resume([ancestorElement, 'a', ancestorElement, '.btn[data-foobar="test"]'], '*.*', fSpecificHandler);
 * resume(buttonElement, '*.*');
 */
export declare function resume(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, handler?: Function | null): number;
/**
 * @namespace Events:fire
 */
/**
 * Fires event handlers of all matched targets for given events.
 *
 * This function does not actually dispatch events, but identifies matches in the internal event map, based on
 * previously registered handlers using "on" and "once" and executes the attached handlers, providing them a synthetic
 * CustomEvent as first parameter, carrying the event name as well as a potential payload. So this, function is
 * using the event map as an event bus, instead of the DOM, so these events also will never bubble, but just hit the
 * currently present handlers identified exactly by the provided parameters.
 *
 * The definition of targets and events works exactly as in "on" and "once", the only difference being, that we have no
 * handler, since if we'd have the handler already, we could just call it.
 *
 * Since we do not use the DOM in this function, we also do not have native events, and therefore we do not have normal
 * event targets we can work with. Instead, this implementation adds the "syntheticTarget" and the
 * "syntheticTargetElements" event properties to the event that is given to the handler. "syntheticTarget" contains
 * the defined event map target, either as a EventTarget or an array of an EventTarget and a corresponding delegation
 * selector (just as you defined them before), while "syntheticTargetElements" returns the actual elements as an
 * iterable array. So, in case of a delegation, this gives you the power to actually work with the current delegation
 * targets, without having to write own logic for this.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to execute event handlers on
 * @param {String|Array<String>} events - the event name(s) to fire, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {?Object} [payload=null] - a plain object payload to relay to the event handlers via the detail of the CustomEvent given to the handler as first parameter
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of handlers actually executed by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:fire
 * @alias fire
 * @see on
 * @see once
 * @see emit
 * @example
 * fire(buttonElement, 'click');
 * fire(linkElement, '*.__default', {importantFlag : true});
 * fire(divElement, 'crash');
 * fire([ancestorElement, 'a'], 'click', {linkWasClicked : true});
 * fire([ancestorElement, '.btn[data-foobar="test"]'], '*.delegated');
 * fire(linkElement, '*');
 * fire([ancestorElement, 'a', ancestorElement, '.btn[data-foobar="test"]'], '*.*');
 * fire(buttonElement, 'click.*', {price : 666});
 */
export declare function fire(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, payload?: Object | null): number;
/**
 * @namespace Events:emit
 */
/**
 * Dispatches synthetic events on all given targets.
 *
 * In contrast to "fire", this function actually dispatches bubbling events on the provided EventTargets. Delegations
 * are resolved using "querySelectorAll". This function does not check actual handler presence using the event map, but
 * blindly emits what has been given, purely using the DOM as the event bus. Handlers defined with "on" and "once" will
 * of course still be triggered if hit, since they always also register a native event listener. The events emitted
 * are purely synthetic basic Events and CustomEvents, lacking special properties, which, for example, MouseEvents
 * provide. So, using "screenX" in the handler will not work. If you need a certain base class for the created events,
 * use the "EventConstructor" to provide the base class and add special options via "eventOptions".
 *
 * The definition of targets and events works almost as in "on" and "once", the only differences being, that we have no
 * handler, and we cannot leave out the event name. Using a wildcard for the namespace will leave out the namespace in
 * the created events.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to dispatch events on
 * @param {String|Array<String>} events - the event name(s) to emit, can be either a single name or a list of names, each name may also have a namespace, separated by a dot, to target all events/namespaces, you may use "*"/"*.*"
 * @param {?Object} [payload=null] - a plain object payload to relay to the event handlers via the detail of the CustomEvent given to the handler as first parameter
 * @param {?Function} [EventConstructor=null] - the default constructor is Event/CustomEvent, if you need another specific synthetic event, provide a constructor such as MouseEvent here
 * @param {?Object} [eventOptions=null] - use this plain object to provide constructor specific options to use in event construction, this should especially come in handy in case you provide a custom EventConstructor
 * @throws error in case no targets are defined
 * @throws error in case no events are defined
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of events actually dispatched by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:emit
 * @alias emit
 * @see on
 * @see once
 * @see fire
 * @example
 * emit([buttonElement, ancestorElement, 'a'], 'click');
 * emit(linkElement, 'click.__default', {defaultClick: true});
 * emit([divElement, document.body], 'crash');
 * emit([ancestorElement, 'a'], 'click', {trackingId : 'abc123'});
 * emit([ancestorElement, '.btn[data-foobar="test"]'], 'click.delegated');
 * emit(ancestorElement, ['crash.test', 'crash.site'], {damage : 1000});
 * emit([ancestorElement, 'a', ancestorElement, '.btn[data-foobar="test"]'], 'click.delegated', null, null, {bubbles : false});
 * emit(buttonElement, 'click.*', {price : 666}, MouseEvent, {bubbles : false});
 */
export declare function emit(targets: EventTarget | Array<EventTarget>, events: string | Array<string>, payload?: Object | null, EventConstructor?: Function | null, eventOptions?: Object | null): number;
/**
 * @namespace Events:offDetachedElements
 */
/**
 * This method completely removes all handlers and listeners for provided targets in case that they
 * are actually an element and not part of the DOM (anymore).
 *
 * The most common use-case for this is to clean the event map after dynamically removing an element from the interface
 * during runtime, maybe as a reaction to a user interaction.
 *
 * Since we are overlaying the DOM event system with a separate (non-weak) event map, handlers in the map do not
 * automatically disappear if the event targets, being elements, are removed from the DOM. In that case, we have to
 * actually unregister events again, for which this is a handy little helper method.
 *
 * There are two common ways to use this:
 * 1. Just call it with the removed element, after removal of the element. This will only remove all data for that
 *    element, if it actually is an element and is not currently in the DOM.
 * 2. Call it without parameters, to iterate all current targets, check if they are elements and currently not in the
 *    DOM and remove all handlers and listeners in that case.
 *
 * So, you can either directly clean-up anything you remove or remove everything, that needs removing and do a general
 * clean-up after everything has been done.
 *
 * Be aware, that the definition of what an element is and if that element is part of the dom is defined by the actual
 * event target. So delegations are not automatically covered by this, since they rely on the ancestor element for
 * event handling.
 *
 * @param {?EventTarget|Array<EventTarget>} [targets=null] - the target(s) to remove from the event map, if not set, all event targets in the current event map are used
 * @returns {Number} the number of targets for which registered handlers and listeners have been removed
 *
 * @memberof Events:offDetachedElements
 * @alias offDetachedElements
 * @example
 * button.remove();
 * offDetachedElements(button);
 * => 1
 * link.innerText = 'test';
 * button.remove();
 * offDetachedElements([link, button]);
 * => 1
 * offDetachedElements()
 * => number of all currently registered targets, being elements and not in the dom
 */
export declare function offDetachedElements(targets?: (EventTarget | null) | Array<EventTarget>): number;
/**
 * @namespace Events:onSwipe
 */
/**
 * Defines a handler for a swipe gesture on (an) element(s).
 * Offers four swipe directions (up/right/down/left), where triggering the handler depends on the distance
 * between touchstart and touchend in relation to the element's width or height, depending on the direction,
 * multiplied by a factor to express a percentage.
 *
 * You may also set this method to also fire upon mouse swipes, by setting "hasToBeTouchDevice" to false.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to register event handlers on
 * @param {String} direction - the direction to bind => up/down/left/right
 * @param {Function} handler - the callback to execute if the event(s) defined in events are being received on target
 * @param {?Number} [dimensionFactor=0.2] - to determine what registers as a swipe we use a percentage of the element's width/height, the touch has to move, default is 20%
 * @param {?Boolean} [hasToBeTouchDevice=true] - if true, makes sure the handlers are only active on touch devices, if false, also reacts to mouse swipes
 * @param {?String} [eventNameSpace='annex-swipe'] - apply an event namespace, which identifies specific events, helpful for a specific unbind later using the same namespace
 * @throws error in case no targets are defined
 * @throws error in case unknown direction is defined
 * @throws error in case handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Function} remover function, which removes all handlers again, added by the current execution
 *
 * @memberof Events:onSwipe
 * @alias onSwipe
 * @see offSwipe
 * @example
 * onSwipe(slider, 'up', e => { e.currentTarget.fadeOut(); });
 * onSwipe(slider, 'right', () => { document.body.dispatchEvent(new CustomEvent('load-previous-thing')); }, 0.15, false, 'foobar-prev');
 */
export declare function onSwipe(targets: EventTarget | Array<EventTarget>, direction: string, handler: Function, dimensionFactor?: number | null, hasToBeTouchDevice?: boolean | null, eventNameSpace?: string | null): Function;
/**
 * @namespace Events:offSwipe
 */
/**
 * Removes (a) handler(s) for a swipe gesture from (an) element(s).
 *
 * Normally all directions are removed individually, but if you leave out `direction` all directions are removed at once.
 *
 * @param {EventTarget|Array<EventTarget>} targets - the target(s) to remove event handlers from
 * @param {?String} [direction=null] - the direction to remove => up/down/left/right, if empty, all directions are removed
 * @param {?Function} [handler=null] - a specific callback function to remove
 * @param {?String} [eventNameSpace='annex-swipe'] - event namespace to remove
 * @param {?Boolean} [tryNativeRemoval=false] - if a target is not part of the EVENT_MAP native removeEventListener is used as a fallback if this is true (handler needs to be set in that case)
 * @throws error in case no targets are defined
 * @throws error in case unknown direction is defined
 * @throws error in case a defined handler is not a function
 * @throws error in case targets are not all usable event targets
 * @throws error in case delegations are missing viable ancestor targets
 * @returns {Number} the number of handlers actually removed by the function call, may also be 0 if nothing matched
 *
 * @memberof Events:offSwipe
 * @alias offSwipe
 * @see onSwipe
 * @example
 * offSwipe(slider, 'right');
 * offSwipe(slider, 'left', fSpecialHandler, 'foobar-prev');
 * offSwipe(slider);
 */
export declare function offSwipe(targets: EventTarget | Array<EventTarget>, direction?: string | null, handler?: Function | null, eventNameSpace?: string | null, tryNativeRemoval?: boolean | null): number;
/**
 * @namespace Events:onDomReady
 */
/**
 * Executes a callback on document ready (DOM parsed, complete and usable, not loaded/onload).
 *
 * @param {Function} callback - function to execute, once document is parsed and ready
 *
 * @memberof Events:onDomReady
 * @alias onDomReady
 * @example
 * onDomReady(() => {
 *     document.body.classList.add('dom-ready');
 * });
 */
export declare function onDomReady(callback: Function): void;
/**
 * @namespace Events:onPostMessage
 */
/**
 * Register an event handler for a post message on a valid target, like a window or an iframe.
 *
 * The handler will only be executed, if the messageType as well as the origin match. The messageType must be
 * part of the payload, using the key "type", which `emitPostMessage` does automatically.
 *
 * Putting the origin as an obligatory parameter at the second place, is deliberate by design, to force everyone
 * to really think about, what to use here. Usually, most people, just throw in the "*" wildcard, paying no attention
 * to the security implications. Please really think about what to use here.
 *
 * A word of advice: keep in mind, that, contrary to most other events in javascript, post messages actually work
 * asynchronously (so you cannot be sure, that the handler has been executed, directly after a post message has been
 * sent) and that messages/payload are not transferred as-is, but are cloned, using the "structured clone algorithm",
 * which means, that not every javascript object is transferable without losses.
 *
 * @param {Window|HTMLIFrameElement} target - window/iframe to register the handler to (iframes are automatically resolved to the contentWindow)
 * @param {String} origin - the origin the received post message has to have, for the handler to get executed (defaults to "*", if receiving a nullish value); a URL counts by its origin only, so "https://foobar.com/path/" matches messages from "https://foobar.com"
 * @param {String} messageType - the type/name the post message has to have, for the handler to get executed (will be checked using the key "type" in the message's payload)
 * @param {Function} handler - the handler to execute, if a post message, matching all conditions, is received
 * @throws error if target is not usable
 * @throws error if origin is "null" or a URL without an origin of its own (file:, data:), which every sandboxed sender reports
 * @return a function, which, if executed, removes everything registered by the current call
 *
 * @memberof Events:onPostMessage
 * @alias onPostMessage
 * @see offPostMessage
 * @see emitPostMessage
 * @see https://developer.mozilla.org/en-US/docs/Glossary/Origin
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm
 * @example
 * const removeAgainFunction = onPostMessage(window, '*', 'foobar-message', () => { doSomething(); });
 * onPostMessage(iframeElement, 'https://foobar.com:80/', 'foobar-message', e => { resizeIframe(e.data.payload.height); });
 */
export declare function onPostMessage(target: Window | HTMLIFrameElement, origin: string, messageType: string, handler: Function): () => void;
/**
 * @namespace Events:offPostMessage
 */
/**
 * Unregister (an) event handler(s) for (a) post message(s) on a valid target, like a window or an iframe.
 *
 * Similar to `off`, this function can handle rather unspecific cases as well as very specific definitions.
 * Just setting the target, removes all registrations for that target. Setting an `origin` and/or a `messageType`
 * additionally, only removes handlers, that were registered explicitly for these values. Adding a handler only
 * removes that specific handler (without origin and/or messageType, the handler is removed everywhere).
 *
 * Putting the origin parameter at the second place, is deliberate by design, to force everyone to really think about,
 * what to use here. Usually, most people, just throw in the "*" wildcard, paying no attention to the security
 * implications, when setting a post message handler. Since we force this on `onPostMessage`, we keep the signature
 * here as well, just making everything except target optional.
 *
 * If you try to remove event handlers not previously created with `onPostMessage` (and therefore there are no fitting
 * target entries in the POST_MESSAGE_MAP), the function will fall back to native `removeEventListener`
 * (if `tryNativeRemoval` is true), but in that case, a handler has to be defined and the return value will not
 * increment, since we do not know if the removal really worked.
 *
 * @param {Window|HTMLIFrameElement} target - window/iframe to remove handler(s) from (iframes are automatically resolved to the contentWindow)
 * @param {?String} [origin=null] - the origin the received post message has to have, for the handler to get executed (defaults to "*", if receiving a nullish value)
 * @param {?String} [messageType=null] - the type/name the post message has to have, for the handler to get executed (will be checked using the key "type" in the message's payload)
 * @param {?Function} [handler=null] - the handler to execute, if a post message, matching all conditions, is received
 * @param {?Boolean} [tryNativeRemoval=true] - if a target is not part of the POST_MESSAGE_MAP native removeEventListener is used as a fallback if this is true (handler needs to be set in that case)
 * @throws error if target is not usable
 * @throws error if origin is "null" or a URL without an origin of its own (file:, data:), which every sandboxed sender reports
 * @return the number of actually removed handlers, that matched the conditions
 *
 * @memberof Events:offPostMessage
 * @alias offPostMessage
 * @see onPostMessage
 * @see emitPostMessage
 * @see https://developer.mozilla.org/en-US/docs/Glossary/Origin
 * @example
 * const offCount = offPostMessage(window, 'https://foobar.com:80/', 'foobar-message');
 * offPostMessage(window, null, null, specialHandlerFunction);
 */
export declare function offPostMessage(target: Window | HTMLIFrameElement, origin?: string | null, messageType?: string | null, handler?: Function | null, tryNativeRemoval?: boolean | null): number;
/**
 * @namespace Events:emitPostMessage
 */
/**
 * Emit/dispatch a post message on a valid target, like a window or an iframe.
 *
 * Putting the origin as an obligatory parameter at the second place, is deliberate by design, to force everyone
 * to really think about, what to use here. Usually, most people, just throw in the "*" wildcard, paying no attention
 * to the security implications. Please really think about what to use here.
 *
 * This function adds the `messageType` automatically to the message/payload using the key `type`. `onPostMessage` will
 * use that information additionally to the `origin` to determine if a registration fits the occurred event. The
 * `payload` will be placed in the message using the key `payload`. So `e.data` will look like this in the
 * handler at the end: `{type : messageType, payload : {...payload}}`
 *
 * A word of advice: keep in mind, that, contrary to most other events in javascript, post messages actually work
 * asynchronously (so you cannot be sure, that the handler has been executed, directly after a post message has been
 * sent) and that messages/payload are not transferred as-is, but are cloned, using the "structured clone algorithm",
 * which means, that not every javascript object is transferable without losses.
 *
 * @param {Window|HTMLIFrameElement} target - window/iframe to receive the post message (iframes are automatically resolved to the contentWindow)
 * @param {String} origin - the origin the current context has to have, to actually send the post message the received post message has to have, this does NOT set the origin! (defaults to "*", if receiving a nullish value)
 * @param {String} messageType - the type/name of the post message (will be checked using the key "type" in the message's payload, which will automatically be set using this function)
 * @param {?*} [payload=null] - a payload to add to the message under the key "payload"
 * @throws error if target is not usable
 * @return the resolved target of the post message
 *
 * @memberof Events:emitPostMessage
 * @alias emitPostMessage
 * @see onPostMessage
 * @see offPostMessage
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage
 * @see https://developer.mozilla.org/en-US/docs/Glossary/Origin
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm
 * @example
 * emitPostMessage(window, '*', 'foobar-message', {timestamp : new Date()});
 * emitPostMessage(iframeElement, 'https://foobar.com:80/', 'foobar-message');
 */
export declare function emitPostMessage(target: Window | HTMLIFrameElement, origin: string, messageType: string, payload?: any | null): HTMLIFrameElement | Window;
//# sourceMappingURL=events.d.ts.map