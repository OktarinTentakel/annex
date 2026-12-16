// generated from source/logging.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Logging
 */
export declare const LOG_LEVELS: string[], XLOG_CONTEXT_COUNTS: {};
export declare let LOG_LEVEL: string, TRY_TO_LOG_TO_PARENT: boolean;
/**
 * @namespace Logging:log
 */
/**
 * Logs a message to the console. Prevents errors in browsers, that don't support this feature.
 * This method is chainable (always returns a chainable object with all methods) and wraps all
 * advanced logging methods like dir, assert and count (https://developer.mozilla.org/en-US/docs/Web/API/Console).
 *
 * Use setLogLevel() on the chainable object to globally define the current log level.
 * 'log' is the default value and allows for all logs to appear on console. 'warn' reduces logs to warnings and errors.
 * 'err' only shows errors on console. Use this to mute debug stuff in production.
 *
 * You can use the method tryToLogToParent(true/false) to instruct log to try to log to the parent window also,
 * which comes in handy if you are developing inside a same domain iframe.
 *
 * @param {...*} [...] - any number of arguments you wish to log
 * @returns {Object} - chainable logging object
 *
 * @memberof Logging:log
 * @alias log
 * @example
 * log(randomVar, 'string');
 * log(false, true);
 * log().group().log(1).log(2).log(3).groupEnd().error('ouch');
 * log().setLogLevel('warn');
 * log('test', {test : 'test'}).setLogLevel('warn').warn('oh noez, but printed').log('not printed').setLogLevel('log').clear();
 * log().tryToLogToParent().log('hooray times two').tryToLogToParent(false);
 */
export declare function log(): Object;
/**
 * @namespace Logging:warn
 */
/**
 * Logs a warning to the console. Prevents errors in browsers, that don't support this feature.
 *
 * @param {...*} [...] - add any number of arguments you wish to log
 *
 * @memberof Logging:warn
 * @alias warn
 * @example
 * warn('warning yo!');
 * warn(randomVar, 'string');
 * warn(false);
 * warn(true);
 */
export declare function warn(): {
    __documentation_for_chainable_object_of_log_execution__(): string;
    setLogLevel(level: any): Object;
    tryToLogToParent(setting: any): Object;
    assert: () => Object;
    clear: () => Object;
    count: () => Object;
    dir: () => Object;
    dirxml: () => Object;
    dirXml: () => Object;
    error(): /*elided*/ any;
    group: () => Object;
    groupCollapsed: () => Object;
    groupEnd: () => Object;
    info: () => Object;
    log(): Object;
    profile: () => Object;
    profileEnd: () => Object;
    table: () => Object;
    time: () => Object;
    timeEnd: () => Object;
    timeLog: () => Object;
    timeStamp: () => Object;
    trace: () => Object;
    warn(): /*elided*/ any;
};
/**
 * @namespace Logging:err
 */
/**
 * Logs an error to the console. Prevents errors in browsers, that don't support this feature.
 *
 * This function is not named error because that already might be misleading with the Error object and is not a verb.
 *
 * @param {...*} [...] - add any number of arguments you wish to log
 *
 * @memberof Logging:err
 * @alias err
 * @example
 * err('error yo!');
 * err(randomVar, 'string');
 * err(false);
 * err(true);
 */
export declare function err(): {
    __documentation_for_chainable_object_of_log_execution__(): string;
    setLogLevel(level: any): Object;
    tryToLogToParent(setting: any): Object;
    assert: () => Object;
    clear: () => Object;
    count: () => Object;
    dir: () => Object;
    dirxml: () => Object;
    dirXml: () => Object;
    error(): /*elided*/ any;
    group: () => Object;
    groupCollapsed: () => Object;
    groupEnd: () => Object;
    info: () => Object;
    log(): Object;
    profile: () => Object;
    profileEnd: () => Object;
    table: () => Object;
    time: () => Object;
    timeEnd: () => Object;
    timeLog: () => Object;
    timeStamp: () => Object;
    trace: () => Object;
    warn(): /*elided*/ any;
};
/**
 * @namespace Logging:xlog
 */
/**
 * X marks the spot. A very simple method for urgent cases of printf-debugging.
 * Simply logs the context of the call to the console, also providing a counter,
 * counting the executions from that context.
 *
 * For real detailed debugging, you have to instantiate/throw an error and work with that information,
 * this is just for quick checking.
 *
 * This method uses Error.stack, which is a rather wonky and unstable feature feature. Use this for debugging and better
 * remove it again afterwards. For more info on Error.stack, read:
 * https://developer.mozilla.org/de/docs/Web/JavaScript/Reference/Global_Objects/Error/Stack
 *
 * @param {?String} [message=null] - an optional message to be printed besides the context information
 *
 * @memberof Logging:xlog
 * @alias xlog
 * @example
 * for( let i = 0; i < 10; i++ ){
 *   xlog('purely optional message');
 * }
 */
export declare function xlog(message?: string | null): void;
//# sourceMappingURL=logging.d.ts.map