// generated from source/polling.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Polling
 */
export declare const POLLS: {
    defaultLoop: null;
    activePollCount: number;
    activePolls: {};
};
/**
 * @namespace Polling:poll
 */
/**
 * Waits for a certain program- or DOM-state before executing a certain action. Waiting is implemented via
 * a global timer (and optionally locals as well). If you need to react to a certain case, that's not
 * defined by standard events and reaction does not have to be razor sharp, this is your method.
 * Pick a name for the state/event you want to poll, define a condition closure and an action closure that
 * holds what is to be done in case the condition works out.
 * Polls end or are repeated after an execution of the action depending on the result of the action closure.
 * There can always be only one poll of a certain name, redefining it overwrites the first one.
 *
 * If you need to evaluate a poll out of the line, to trigger a sharp synchronous evaluation due to an event
 * for example, you can use the "fire" method of the poll object itself, which will trigger the condition and all
 * subsequent actions. You can provide a boolean parameter to this function to override manually if the result
 * should be considered changed to the last run. You can only fire polls, that are still active, you can check this
 * state easily via "isActive" on the poll.
 *
 * @param {String} name - name of the state or event you are waiting/polling for
 * @param {Function} fCondition - closure to define the state to wait for, returns true if state exists and false if not
 * @param {Function} fAction - closure to define action to take place if condition is fulfilled, poll removes itself if this evaluates to true, receives Boolean parameter defining if condition result has changed since last call
 * @param {?Function} [fElseAction=null] - closure to define action to take place if condition is not fulfilled, receives Boolean parameter defining if condition result has changed since last call
 * @param {?Number} [newLoopMs=250] - sets interval length from here on, resets global loop if useOwnTimer is not set, otherwise sets local interval for that poll poll
 * @param {?Boolean} [useOwnTimer=false] - has to be true to tell the poll to use an independent local timer instead of the global one, use this if you need different levels of fuzziness for you polls, performance-wise it's better to have less independent intervals running
 * @throws error in case name, fCondition or fAction are missing or unfit to use
 * @returns {Object} new poll - structure: {name, condition, action, elseAction, loop, lastPollResult, isActive, fire()}
 *
 * @memberof Polling:poll
 * @alias poll
 * @see unpoll
 * @example
 * const pollBodyHeightPermanently = poll('permanent-body-height-poll', function(){ return document.body.scrollHeight > 1000; }, function(changed){ console.log(`too high${changed ? ' as of yet' : ''}!`); }, null, 5000);
 * const pollBodyHeightAndStopIfHighEnough = poll('one-time-body-height-poll', function(){ return document.body.scrollHeight > 1000; }, function(){ console.log('high enough!'); return true; }, function(){ console.log('not high enough yet :(') }, null, true);
 */
export declare function poll(name: string, fCondition: Function, fAction: Function, fElseAction?: Function | null, newLoopMs?: number | null, useOwnTimer?: boolean | null): Object;
/**
 * @namespace Polling:unpoll
 */
/**
 * Removes an active poll.
 *
 * @param {String|Object} poll - name of the poll to be removed or the poll object itself
 * @returns {Boolean} true if poll has been removed, false if poll has not been found
 *
 * @memberof Polling:unpoll
 * @alias unpoll
 * @see poll
 * @example
 * unpoll('permanent-body-height-poll');
 * unpoll(pollBodyHeightAndStopIfHighEnough);
 */
export declare function unpoll(poll: string | Object): boolean;
//# sourceMappingURL=polling.d.ts.map