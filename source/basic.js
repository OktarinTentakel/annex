/**
 * ~BASIC~
 *
 * Type checks, value guards and small helpers the other modules build on.
 *
 * @file
 **/



/**
 * @namespace Basic
 **/

const MODULE_NAME = 'Basic';



//###[ IMPORTS ]########################################################################################################

import {log, warn} from './logging.js';



//###[ DATA ]###########################################################################################################

const DEFERRED_STATUSES = {
	pending : 'pending',
	fulfilled : 'fulfilled',
	rejected : 'rejected',
};



//###[ EXPORTS ]########################################################################################################

/**
 * @namespace Basic:assert
 **/

/**
 * Throws an error with the given message if the condition is falsy.
 *
 * Use it to guard arguments and states early, with a message naming module, function and problem
 * (`Module:function | what went wrong`), so a failure says where it comes from.
 *
 * @param {*} condition - the condition to check, the assertion fails if it is falsy
 * @param {string} [message='assert exception: assertion failed'] - the message of the error if the assertion fails
 * @throws {Error} carrying the message, if the condition is falsy
 *
 * @memberof Basic:assert
 * @alias assert
 * @example
 * assert(isPlainObject({size : 'xl'}), 'Cart:addItem | options must be a plain object');
 * //=> nothing happens
 *
 * assert(isInt(1.5), 'Cart:addItem | quantity must be an integer');
 * //=> throws Error('Cart:addItem | quantity must be an integer')
 **/
export function assert(condition, message){
	if( !condition ){
		message = orDefault(message, 'assert exception: assertion failed', 'str');
		throw new Error(message);
	}
}



/**
 * @namespace Basic:attempt
 **/

/**
 * The code attempt executes, called without arguments, its result is ignored.
 *
 * @callback TypeDef_AttemptClosure
 * @returns {*} anything, the result is ignored
 *
 * @memberof Basic
 **/

/**
 * Attempts to compute contents of closure and catch all occurring exceptions.
 * The boolean result tells you if the operation was successful or not.
 *
 * This is most helpful when used to test value conversions or other atomic/singular operations, where it
 * is just important if something isolated works or not.
 *
 * Do not encapsulate complex code in the closure and mind recursively occurring exceptions!
 * The closure runs synchronously: an async closure counts as successful, its rejection is not caught.
 *
 * @param {TypeDef_AttemptClosure} closure - the code to test
 * @returns {boolean} true if no exception occurred
 * @throws {Error} if closure is not a function
 *
 * @memberof Basic:attempt
 * @alias attempt
 * @example
 * attempt(() => JSON.parse('{"a" : 1}'));
 * //=> true
 *
 * attempt(() => JSON.parse('{a : 1}'));
 * //=> false
 **/
export function attempt(closure){
	const __methodName__ = 'attempt';

	assert(isFunction(closure), `${MODULE_NAME}:${__methodName__} | closure is no function`);

	try {
		closure();
	} catch {
		return false;
	}

	return true;
}



/**
 * @namespace Basic:hasValue
 **/

/**
 * Checks if all arguments have a value, being neither undefined nor null (not "nullish").
 * Called without arguments, there is nothing that has a value, so the result is false.
 *
 * @param {...*} args - arguments to check for values
 * @returns {boolean} true if all arguments have a value
 *
 * @memberof Basic:hasValue
 * @alias hasValue
 * @see isNullish
 * @example
 * hasValue(0, '', false);
 * //=> true
 *
 * hasValue(1, null);
 * //=> false
 *
 * hasValue();
 * //=> false
 **/
export function hasValue(...args){
	if( args.length === 0 ) return false;

	let res = true;

	args.forEach(value => {
		res &&= ((value !== undefined) && (value !== null));
	});

	return res;
}



/**
 * @namespace Basic:size
 **/

/**
 * Determines the size of a collection or value.
 *
 * A collection, in the sense of this function, is something with countable values:
 * - Arrays return their length
 * - Sets and Maps return their size
 * - Strings return their (character) length
 * - Iterators and generators return the number of their remaining values, which consumes them
 * - Objects return the length of their value list
 * - any object implementing .values() returns the length of the returned value list
 * - everything else returns null
 *
 * @param {*} target - a collection/value to determine the size of
 * @param {boolean} [countStringCharacters=true] - if we want to determine the length of a string, we'd normally
 *   like to count actual characters, but length normally returns the technical length counting more than one for
 *   Unicode chars, set this to "false" to use technical length instead of characters
 * @returns {number|null} the size of the collection or null if no size could be determined
 *
 * @memberof Basic:size
 * @alias size
 * @example
 * size('日本国💩👻');
 * //=> 5
 *
 * size('日本国💩👻', false);
 * //=> 7
 *
 * size({a : 1, b : new Date(), c : [1, 2, 3]});
 * //=> 3
 *
 * size(['test', 'test', 'test']);
 * //=> 3
 *
 * size(new Set(['test1', 'test2', 'test3']));
 * //=> 3
 *
 * size(new Set(['test1', 'test2', 'test3']).values());
 * //=> 3
 *
 * size(new Map([[1, 1], [new Date(), new Date()], ['foo', 'bar']]));
 * //=> 3
 *
 * size(new Map([[1, 1], [new Date(), new Date()], ['foo', 'bar']]).values());
 * //=> 3
 *
 * size(null);
 * //=> null
 *
 * size(undefined);
 * //=> null
 **/
export function size(target, countStringCharacters=true){
	if( isFunction(target?.values) ) return Array.from(target.values()).length;

	let res;
	switch( getType(target) ){
		case 'array':
			res = target.length;
		break;

		case 'set':
		case 'map':
			res = target.size;
		break;

		case 'iterator':
		case 'generator':
			res = Array.from(target).length;
		break;

		case 'string':
			// see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length#description
			res = countStringCharacters ? [...target].length : target.length;
		break;

		case 'object':
			res = Object.values(target).length;
		break;

		default:
			res = null;
		break;
	}

	return res;
}



/**
 * @namespace Basic:isEmpty
 **/

/**
 * Checks if arguments represent "empty" (undefined, null, '', 0, [], {} or an empty Set/Map) values.
 * Will return true if all arguments are considered empty, which includes calling it without any.
 * NaN, false and 0n are not empty by default.
 *
 * You can supply additional empty values by providing an object having the key "__empty__" as
 * any single parameter. Multiple occurrences will be merged.
 *
 * @param {...*} args - arguments to check for "emptiness"
 * @returns {boolean} true if all arguments are considered empty
 *
 * @memberof Basic:isEmpty
 * @alias isEmpty
 * @see isNullish
 * @see size
 * @example
 * isEmpty('', [], {}, new Map());
 * //=> true
 *
 * isEmpty(0, 'a');
 * //=> false
 *
 * isEmpty({__empty__ : [false, '0']}, false, '0', null);
 * //=> true
 **/
export function isEmpty(...args){
	let
		res = true,
		emptyValues = [undefined, null, '', 0]
	;

	args.forEach(obj => {
		if( isArray(obj?.__empty__) ){
			emptyValues = emptyValues.concat(obj.__empty__);
		}
	});
	emptyValues = Array.from(new Set(emptyValues));

	args.forEach(obj => {
		if( res && !isArray(obj?.__empty__) ){
			res = emptyValues.includes(obj);

			if( !res ){
				res = (size(obj) === 0);
			}
		}
	});

	return res;
}



/**
 * @namespace Basic:isNullish
 **/

/**
 * Checks if arguments represent "nullish" (undefined or null) values.
 * Will return true if all arguments are considered nullish, which includes calling it without any.
 *
 * You can supply additional nullish values by providing an object having the key "__nullish__" as
 * any single parameter. Multiple occurrences will be merged.
 *
 * @param {...*} args - arguments to check for being "nullish"
 * @returns {boolean} true if all arguments are considered nullish
 *
 * @memberof Basic:isNullish
 * @alias isNullish
 * @see hasValue
 * @see isEmpty
 * @example
 * isNullish(undefined, null);
 * //=> true
 *
 * isNullish(null, 0);
 * //=> false
 *
 * isNullish({__nullish__ : [0, false]}, null, 0, false);
 * //=> true
 **/
export function isNullish(...args){
	let
		res = true,
		nullishValues = [undefined, null]
	;

	args.forEach(obj => {
		if( isArray(obj?.__nullish__) ){
			nullishValues = nullishValues.concat(obj.__nullish__);
		}
	});
	nullishValues = Array.from(new Set(nullishValues));

	args.forEach(obj => {
		if( res && !isArray(obj?.__nullish__) ){
			res = nullishValues.includes(obj);
		}
	});

	return res;
}



/**
 * @namespace Basic:hasMembers
 **/

/**
 * "Validates" an object in a very basic way by checking if all given members are present and are not nullish.
 * A nullish object has no members at all.
 *
 * @param {*} obj - the object to check
 * @param {string|Array.<string>} memberNames - the name(s) of the members/properties to check
 * @param {boolean} [verbose=false] - defines if missing members should be printed to console
 * @returns {boolean} true if all memberNames present and not nullish
 *
 * @memberof Basic:hasMembers
 * @alias hasMembers
 * @see hasValue
 * @example
 * hasMembers({fluff : true, meow : 'loud'}, ['fluff', 'meow']);
 * //=> true
 *
 * hasMembers({fluff : true, meow : null}, ['fluff', 'meow']);
 * //=> false
 *
 * hasMembers(null, 'fluff');
 * //=> false
 **/
export function hasMembers(obj, memberNames, verbose=false){
	memberNames = orDefault(memberNames, [], 'arr');
	verbose = orDefault(verbose, false, 'bool');

	let res = true;

	memberNames.forEach(memberName => {
		if( !hasValue(obj?.[`${memberName}`]) ){
			if( verbose ){
				log().info(`${MODULE_NAME}:hasMembers | missing member ${memberName}`);
			}

			res = false;
		}
	});

	return res;
}



/**
 * @namespace Basic:orDefault
 **/

/**
 * A custom caster for orDefault, transforming a value that is not considered empty.
 *
 * @callback TypeDef_OrDefaultCaster
 * @param {*} value - the value to transform
 * @returns {*} the transformed value
 *
 * @memberof Basic
 **/

/**
 * Returns a default value instead of an empty one: undefined, null and any additional empty values given.
 * Define a caster to force a value that is not empty into a certain data type.
 * The basic use case for this is streamlining function arguments before usage.
 *
 * The caster only applies to values that are not considered empty, and its result is not checked again:
 * `orDefault('abc', 42, 'int')` returns NaN, not 42. Caster names are case-insensitive.
 *
 * @param {*} value - the value to evaluate
 * @param {*} defaultValue - the default value to use if the value is considered empty
 * @param {?"str"|"string"
 *     |"int"|"integer"
 *     |"bool"|"boolean"
 *     |"float"
 *     |"arr"|"array"
 *     |TypeDef_OrDefaultCaster
 *   } [caster=null] - either a default caster by (string) name or a function getting the value and returning the
 *   transformed value, anything else leaves the value as it is
 * @param {?Array.<*>} [additionalEmptyValues=null] - if set, provides a list of additional values to be
 *   considered empty, apart from undefined and null
 * @returns {*} (cast) value or defaultValue
 *
 * @memberof Basic:orDefault
 * @alias orDefault
 * @see isNullish
 * @example
 * orDefault(undefined, 42);
 * //=> 42
 *
 * orDefault('13', 42, 'int');
 * //=> 13
 *
 * orDefault('none', 'kittens!', 'string', ['', 'none']);
 * //=> 'kittens!'
 *
 * orDefault('1983-03-16', null, value => new Date(value)).getFullYear();
 * //=> 1983
 **/
export function orDefault(value, defaultValue, caster=null, additionalEmptyValues=null){
	if( hasValue(additionalEmptyValues) ){
		additionalEmptyValues = [].concat(additionalEmptyValues);
	} else {
		additionalEmptyValues = [];
	}

	if( hasValue(caster) ){
		if(
			isString(caster)
			&& [
				'str', 'string',
				'int', 'integer',
				'bool', 'boolean',
				'float',
				'arr', 'array'
			].includes(caster.toLowerCase())
		){
			caster = `${caster}`.toLowerCase();

			if( ['str', 'string'].includes(caster) ){
				caster = function(value){ return `${value}`; };
			} else if( ['int', 'integer'].includes(caster) ){
				caster = function(value){ return parseInt(value, 10); };
			} else if( ['bool', 'boolean'].includes(caster) ){
				caster = function(value){ return !!value; };
			} else if( caster === 'float' ){
				caster = function(value){ return parseFloat(value); };
			} else if( ['arr', 'array'].includes(caster) ){
				caster = function(value){ return [].concat(value); };
			}
		} else if( !isFunction(caster) ){
			caster = function(value){ return value; };
		}
	} else {
		caster = function(value){ return value; };
	}

	if( isNullish(value, {__nullish__ : additionalEmptyValues}) ){
		return defaultValue;
	} else {
		return caster(value);
	}
}



/**
 * @namespace Basic:getType
 **/

/**
 * Detects the type of a value, like the
 * [typeof operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof) does,
 * but telling apart many more types, such as arrays, dates and frontend types like "htmlelement" or "nodelist".
 *
 * Async functions and generator functions are "function". Instances of other classes, boxed primitives
 * (`new Number(1)`) and promises are "object".
 *
 * Detected types:
 * - "undefined"|"null"
 * - "number"|"bigint"|"boolean"|"string"
 * - "object"|"array"
 * - "function"
 * - "date"|"error"|"regexp"|"symbol"
 * - "set"|"weakset"|"map"|"weakmap"
 * - "generator"|"iterator"
 * - "window"
 * - "url"|"urlsearchparams"
 * - "htmldocument"
 * - "htmlelement"|"svgelement"
 * - "htmlcollection"|"nodelist"
 *
 * @param {*} value - variable to check the type of
 * @returns {"undefined"|"null"
 *     |"number"|"bigint"|"boolean"|"string"
 *     |"object"|"array"
 *     |"function"
 *     |"date"|"error"|"regexp"|"symbol"
 *     |"set"|"weakset"|"map"|"weakmap"
 *     |"generator"|"iterator"
 *     |"window"
 *     |"url"|"urlsearchparams"
 *     |"htmldocument"
 *     |"htmlelement"|"svgelement"
 *     |"htmlcollection"|"nodelist"
 *   } the value type in lower case
 *
 * @memberof Basic:getType
 * @alias getType
 * @see isA
 * @example
 * getType([1, 2, 3]);
 * //=> 'array'
 *
 * getType(async () => {});
 * //=> 'function'
 *
 * getType(document.body);
 * //=> 'htmlelement'
 *
 * getType(new Number(1));
 * //=> 'object'
 **/
export function getType(value){
	if( !hasValue(value) ) return `${value}`.toLowerCase();

	const
		deepType = Object.prototype.toString.call(value).slice(8, -1).toLowerCase(),
		// the internal class names that are already the type we report
		deepTypes = [
			'array', 'bigint', 'date', 'error', 'function', 'generator', 'regexp', 'symbol',
			'set', 'weakset', 'map', 'weakmap',
			'htmldocument', 'htmlcollection', 'nodelist', 'window', 'url', 'urlsearchparams',
		]
	;

	// async functions, generator functions and async generator functions are all callable functions
	if( /^(async)?(generator)?function$/.test(deepType) ) return 'function';
	if( deepType === 'document' ) return 'htmldocument';
	if( deepType === 'element' ) return 'htmlelement';
	if( /^html.*element$/.test(deepType) ) return 'htmlelement';
	if( /^svg.*element$/.test(deepType) ) return 'svgelement';
	if( /^.*iterator$/.test(deepType) ) return 'iterator';

	return deepTypes.includes(deepType)
		? deepType
		: ((typeof value === 'object') || (typeof value === 'function')) ? 'object' : typeof value
	;
}



/**
 * @namespace Basic:isA
 **/

/**
 * Checks if a value is of a certain type, as getType detects it.
 * Type names are case-insensitive. An unknown type name logs a warning and returns false.
 *
 * Supported types:
 * - "undefined"|"null"
 * - "number"|"bigint"|"boolean"|"string"
 * - "object"|"array"
 * - "function"
 * - "date"|"error"|"regexp"|"symbol"
 * - "set"|"weakset"|"map"|"weakmap"
 * - "generator"|"iterator"
 * - "window"
 * - "url"|"urlsearchparams"
 * - "htmldocument"
 * - "htmlelement"|"svgelement"
 * - "htmlcollection"|"nodelist"
 *
 * @param {*} value - value to check the type of
 * @param {"undefined"|"null"
 *     |"number"|"bigint"|"boolean"|"string"
 *     |"object"|"array"
 *     |"function"
 *     |"date"|"error"|"regexp"|"symbol"
 *     |"set"|"weakset"|"map"|"weakmap"
 *     |"generator"|"iterator"
 *     |"window"
 *     |"url"|"urlsearchparams"
 *     |"htmldocument"
 *     |"htmlelement"|"svgelement"
 *     |"htmlcollection"|"nodelist"
 *   } type - the name of the type to check for, see above for supported types
 * @returns {boolean} true if value is of given type
 *
 * @memberof Basic:isA
 * @alias isA
 * @see getType
 * @example
 * isA(new Date(), 'date');
 * //=> true
 *
 * isA([], 'object');
 * //=> false
 **/
export function isA(value, type){
	if(
		[
			'undefined', 'null',
			'number', 'bigint', 'boolean', 'string',
			'object', 'array',
			'function',
			'date', 'error', 'regexp', 'symbol',
			'set', 'weakset', 'map', 'weakmap',
			'generator', 'iterator',
			'window',
			'url', 'urlsearchparams',
			'htmldocument',
			'htmlelement', 'svgelement',
			'htmlcollection', 'nodelist',
		].includes(`${type}`.toLowerCase())
	){
		return getType(value) === `${type}`.toLowerCase();
	} else {
		warn(`${MODULE_NAME}:isA | "${type}" is not a recognized type`);
		return false;
	}
}



/**
 * @namespace Basic:isBoolean
 **/

/**
 * Returns if a value is a boolean value.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a boolean
 *
 * @memberof Basic:isBoolean
 * @alias isBoolean
 * @example
 * isBoolean(false);
 * //=> true
 *
 * isBoolean('true');
 * //=> false
 **/
export function isBoolean(value){
	return isA(value, 'boolean');
}



/**
 * @namespace Basic:isNumber
 **/

/**
 * Returns if a value is a number. NaN and Infinity are numbers too, numeric strings are not.
 *
 * To check numbers in more detail, use isInt, isFloat and isNaN.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a number
 *
 * @memberof Basic:isNumber
 * @alias isNumber
 * @see isInt
 * @see isFloat
 * @see isNaN
 * @example
 * isNumber(42.42);
 * //=> true
 *
 * isNumber(NaN);
 * //=> true
 *
 * isNumber('42');
 * //=> false
 **/
export function isNumber(value){
	return isA(value, 'number');
}



/**
 * @namespace Basic:isBigInt
 **/

/**
 * Returns if a value is a BigInt value.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a BigInt
 *
 * @memberof Basic:isBigInt
 * @alias isBigInt
 * @example
 * isBigInt(42n);
 * //=> true
 *
 * isBigInt(42);
 * //=> false
 **/
export function isBigInt(value){
	return isA(value, 'bigint');
}



/**
 * @namespace Basic:isInt
 **/

/**
 * Returns if a value is an integer number: a number without a fraction, not a numeric string.
 * Since JS only knows the data type "number", all integers are usable as floats, but not the other way round.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an integer number
 *
 * @memberof Basic:isInt
 * @alias isInt
 * @see isSafeInt
 * @see isFloat
 * @see isNumber
 * @example
 * isInt(42);
 * //=> true
 *
 * isInt(42.42);
 * //=> false
 *
 * isInt('42');
 * //=> false
 **/
export function isInt(value){
	return Number.isInteger(value);
}



/**
 * @namespace Basic:isSafeInt
 **/

/**
 * Returns if a value is an integer number JS represents exactly: from -(2^53 - 1) to 2^53 - 1, the range of
 * `Number.MIN_SAFE_INTEGER` and `Number.MAX_SAFE_INTEGER`. Beyond it, integers lose precision silently: 2^53 + 1
 * equals 2^53, so calculations with such numbers, or digits read from them, cannot be trusted.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an integer number within the safe range
 *
 * @memberof Basic:isSafeInt
 * @alias isSafeInt
 * @see isInt
 * @example
 * isSafeInt(42);
 * //=> true
 *
 * isSafeInt(2 ** 53);
 * //=> false
 *
 * isSafeInt('42');
 * //=> false
 **/
export function isSafeInt(value){
	return Number.isSafeInteger(value);
}



/**
 * @namespace Basic:isFloat
 **/

/**
 * Returns if a value is a number usable as a float in calculations, not a numeric string.
 * JS puts integers and floats into the same "number" type, so every integer is a float too, but not the other way
 * round. NaN is not a float, Infinity is.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is usable in a float context
 *
 * @memberof Basic:isFloat
 * @alias isFloat
 * @see isInt
 * @see isNumber
 * @example
 * isFloat(42.42);
 * //=> true
 *
 * isFloat(42);
 * //=> true
 *
 * isFloat('42.42');
 * //=> false
 **/
export function isFloat(value){
	return parseFloat(value) === value;
}



/**
 * @namespace Basic:isNaN
 **/

/**
 * Returns if a value is NaN.
 *
 * By default, this checks if the value is the value NaN itself, which is the only JS value not identical to
 * itself. Set checkForIdentity to false to use the global isNaN() instead, which tells if a value cannot be
 * coerced to a number: '5' can, so it is not NaN that way, although it is no number either.
 *
 * Importing this function shadows the global isNaN in the importing module.
 *
 * @param {*} value - the value to check
 * @param {boolean} [checkForIdentity=true] - set to false to use the global isNaN() and its coercion
 * @returns {boolean} true if value is NaN
 *
 * @memberof Basic:isNaN
 * @alias isNaN
 * @see isNumber
 * @example
 * isNaN(0 / 0);
 * //=> true
 *
 * isNaN('foo');
 * //=> false
 *
 * isNaN('foo', false);
 * //=> true
 **/
export function isNaN(value, checkForIdentity=true){
	checkForIdentity = orDefault(checkForIdentity, true, 'bool');

	if( checkForIdentity ){
		return value !== value;
	} else {
		return globalThis.isNaN(value);
	}
}



/**
 * @namespace Basic:isString
 **/

/**
 * Returns if a value is a string.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a string
 *
 * @memberof Basic:isString
 * @alias isString
 * @example
 * isString('foo');
 * //=> true
 *
 * isString(new String('foo'));
 * //=> false
 **/
export function isString(value){
	return isA(value, 'string');
}



/**
 * @namespace Basic:isSymbol
 **/

/**
 * Returns if a value is a symbol.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a symbol
 *
 * @memberof Basic:isSymbol
 * @alias isSymbol
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol
 * @example
 * isSymbol(Symbol('foo'));
 * //=> true
 *
 * isSymbol('foo');
 * //=> false
 **/
export function isSymbol(value){
	return isA(value, 'symbol');
}



/**
 * @namespace Basic:isFunction
 **/

/**
 * Returns if a value is a function, including async functions, generator functions and classes.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a function
 *
 * @memberof Basic:isFunction
 * @alias isFunction
 * @example
 * isFunction(async () => {});
 * //=> true
 *
 * isFunction({call : () => {}});
 * //=> false
 **/
export function isFunction(value){
	return isA(value, 'function');
}



/**
 * @namespace Basic:isObject
 **/

/**
 * Returns if a value is an object without a more specific type.
 *
 * Arrays, dates, maps and every other type getType knows do not count: `isObject([])` is false. What counts are
 * objects getType reports as "object", such as plain objects, instances of classes and promises. To check for
 * plain objects only, use isPlainObject().
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an object without a more specific type
 *
 * @memberof Basic:isObject
 * @alias isObject
 * @see isPlainObject
 * @see getType
 * @example
 * isObject({a : 1});
 * //=> true
 *
 * isObject(new (class Foo {})());
 * //=> true
 *
 * isObject([]);
 * //=> false
 *
 * isObject(null);
 * //=> false
 **/
export function isObject(value){
	return isA(value, 'object');
}



/**
 * @namespace Basic:isPlainObject
 **/

/**
 * Returns if a value is a "plain object", like the object literal `{hello : 'world'}`.
 * This is especially helpful when dealing with config objects.
 *
 * Only objects whose constructor is Object qualify, however they were built: instances of classes do not, and
 * neither do objects without prototype, created by Object.create(null).
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a plain object
 *
 * @memberof Basic:isPlainObject
 * @alias isPlainObject
 * @see isObject
 * @example
 * isPlainObject({hello : 'world'});
 * //=> true
 *
 * isPlainObject(new (class Foo {})());
 * //=> false
 *
 * isPlainObject(Object.create(null));
 * //=> false
 **/
export function isPlainObject(value){
	return isObject(value)
		&& (value.constructor === Object)
		&& Object.prototype.toString.call(value) === '[object Object]'
	;
}



/**
 * @namespace Basic:isArray
 **/

/**
 * Returns if a value is an array.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an array
 *
 * @memberof Basic:isArray
 * @alias isArray
 * @example
 * isArray([1, 2, 3]);
 * //=> true
 *
 * isArray(new Set([1, 2, 3]));
 * //=> false
 **/
export function isArray(value){
	return isA(value, 'array');
}



/**
 * @namespace Basic:isDate
 **/

/**
 * Returns if a value is a date.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a date
 *
 * @memberof Basic:isDate
 * @alias isDate
 * @example
 * isDate(new Date());
 * //=> true
 *
 * isDate('2026-12-15');
 * //=> false
 **/
export function isDate(value){
	return isA(value, 'date');
}



/**
 * @namespace Basic:isError
 **/

/**
 * Returns if a value is an error.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an error
 *
 * @memberof Basic:isError
 * @alias isError
 * @example
 * isError(new TypeError('foo'));
 * //=> true
 *
 * isError('foo');
 * //=> false
 **/
export function isError(value){
	return isA(value, 'error');
}



/**
 * @namespace Basic:isGenerator
 **/

/**
 * Returns if a value is a generator.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a generator
 *
 * @memberof Basic:isGenerator
 * @alias isGenerator
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator
 * @example
 * isGenerator((function*(){ yield 1; })());
 * //=> true
 *
 * isGenerator(function*(){ yield 1; });
 * //=> false
 **/
export function isGenerator(value){
	return isA(value, 'generator');
}



/**
 * @namespace Basic:isIterator
 **/

/**
 * Returns if a value is an iterator.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an iterator
 *
 * @memberof Basic:isIterator
 * @alias isIterator
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator
 * @example
 * isIterator(new Set([1, 2]).values());
 * //=> true
 *
 * isIterator(new Set([1, 2]));
 * //=> false
 **/
export function isIterator(value){
	return isA(value, 'iterator');
}



/**
 * @namespace Basic:isRegExp
 **/

/**
 * Returns if a value is a regular expression.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a regular expression
 *
 * @memberof Basic:isRegExp
 * @alias isRegExp
 * @example
 * isRegExp(/foo/g);
 * //=> true
 *
 * isRegExp('/foo/g');
 * //=> false
 **/
export function isRegExp(value){
	return isA(value, 'regexp');
}



/**
 * @namespace Basic:isSet
 **/

/**
 * Returns if a value is a set.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a set
 *
 * @memberof Basic:isSet
 * @alias isSet
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set
 * @example
 * isSet(new Set());
 * //=> true
 *
 * isSet(new WeakSet());
 * //=> false
 **/
export function isSet(value){
	return isA(value, 'set');
}



/**
 * @namespace Basic:isWeakSet
 **/

/**
 * Returns if a value is a weak set.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a weak set
 *
 * @memberof Basic:isWeakSet
 * @alias isWeakSet
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet
 * @example
 * isWeakSet(new WeakSet());
 * //=> true
 *
 * isWeakSet(new Set());
 * //=> false
 **/
export function isWeakSet(value){
	return isA(value, 'weakset');
}



/**
 * @namespace Basic:isMap
 **/

/**
 * Returns if a value is a map.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a map
 *
 * @memberof Basic:isMap
 * @alias isMap
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
 * @example
 * isMap(new Map());
 * //=> true
 *
 * isMap({});
 * //=> false
 **/
export function isMap(value){
	return isA(value, 'map');
}



/**
 * @namespace Basic:isWeakMap
 **/

/**
 * Returns if a value is a weak map.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a weak map
 *
 * @memberof Basic:isWeakMap
 * @alias isWeakMap
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap
 * @example
 * isWeakMap(new WeakMap());
 * //=> true
 *
 * isWeakMap(new Map());
 * //=> false
 **/
export function isWeakMap(value){
	return isA(value, 'weakmap');
}



/**
 * @namespace Basic:isDocument
 **/

/**
 * Returns if a value is an HTML document.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an HTML document
 *
 * @memberof Basic:isDocument
 * @alias isDocument
 * @example
 * isDocument(document);
 * //=> true
 *
 * isDocument(document.body);
 * //=> false
 **/
export function isDocument(value){
	return isA(value, 'htmldocument');
}



/**
 * @namespace Basic:isElement
 **/

/**
 * Returns if a value is an HTML element.
 *
 * Be aware that this explicitly means an element, not necessarily any node.
 * So text nodes, comments, and such do not qualify.
 * Also keep in mind that SVGs are also something different.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an HTML element
 *
 * @memberof Basic:isElement
 * @alias isElement
 * @see isSvg
 * @example
 * isElement(document.body);
 * //=> true
 *
 * isElement(document.createTextNode('foo'));
 * //=> false
 **/
export function isElement(value){
	return isA(value, 'htmlelement');
}



/**
 * @namespace Basic:isSvg
 **/

/**
 * Returns if a value is an SVG element.
 *
 * Keep in mind that SVG and HTML elements are closely related, but different.
 * This function will explicitly identify SVG elements, while isElement() will
 * explicitly identify HTML elements. You'll need to use both to cover them together.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is an SVG element
 *
 * @memberof Basic:isSvg
 * @alias isSvg
 * @see isElement
 * @example
 * isSvg(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
 * //=> true
 *
 * isSvg(document.createElement('svg'));
 * //=> false
 **/
export function isSvg(value){
	return isA(value, 'svgelement');
}



/**
 * @namespace Basic:isCollection
 **/

/**
 * Returns if a value is a collection of HTML elements.
 *
 * Keep in mind that a collection and a node list are two different DOM concepts,
 * closely related, but different; representing two different levels of abstraction.
 * While elements are real elements with tags and attributes, nodes can also be text and comment nodes.
 * Both also use a different API. Which type you get strongly depends on the approach you are using
 * (querySelector vs. children vs. childNodes).
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a collection of HTML elements
 *
 * @memberof Basic:isCollection
 * @alias isCollection
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLCollection
 * @see isNodeList
 * @example
 * isCollection(document.body.children);
 * //=> true
 *
 * isCollection(document.body.childNodes);
 * //=> false
 **/
export function isCollection(value){
	return isA(value, 'htmlcollection');
}



/**
 * @namespace Basic:isNodeList
 **/

/**
 * Returns if a value is a node list.
 *
 * Keep in mind that a collection and a node list are two different DOM concepts,
 * closely related, but different; representing two different levels of abstraction.
 * While elements are real elements with tags and attributes, nodes can also be text and comment nodes.
 * Both also use a different API. Which type you get strongly depends on the approach you are using
 * (querySelector vs. children vs. childNodes).
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a node list
 *
 * @memberof Basic:isNodeList
 * @alias isNodeList
 * @see https://developer.mozilla.org/en-US/docs/Web/API/NodeList
 * @example
 * isNodeList(document.querySelectorAll('body'));
 * //=> true
 *
 * isNodeList(document.body.children);
 * //=> false
 **/
export function isNodeList(value){
	return isA(value, 'nodelist');
}



/**
 * @namespace Basic:isWindow
 **/

/**
 * Returns if a value is a window.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a window
 *
 * @memberof Basic:isWindow
 * @alias isWindow
 * @example
 * isWindow(window);
 * //=> true
 *
 * isWindow(document);
 * //=> false
 **/
export function isWindow(value){
	return isA(value, 'window');
}



/**
 * @namespace Basic:isUrl
 **/

/**
 * Returns if a value is a URL object.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a URL object
 *
 * @memberof Basic:isUrl
 * @alias isUrl
 * @example
 * isUrl(new URL('https://example.com/foo'));
 * //=> true
 *
 * isUrl('https://example.com/foo');
 * //=> false
 **/
export function isUrl(value){
	return isA(value, 'url');
}



/**
 * @namespace Basic:isUrlSearchParams
 **/

/**
 * Returns if a value is a URLSearchParams object.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a URLSearchParams object
 *
 * @memberof Basic:isUrlSearchParams
 * @alias isUrlSearchParams
 * @example
 * isUrlSearchParams(new URLSearchParams('?a=1'));
 * //=> true
 *
 * isUrlSearchParams('?a=1');
 * //=> false
 **/
export function isUrlSearchParams(value){
	return isA(value, 'urlsearchparams');
}



/**
 * @namespace Basic:isEventTarget
 **/

/**
 * Returns if a value is an EventTarget, which means that it is able to dispatch and receive events.
 *
 * This is determined via duck-typing and not via class inheritance check, since this method is not
 * about type-safety, but the question if we can use the target for events, which is simply determined
 * by three essential object methods: "addEventListener", "removeEventListener" and "dispatchEvent".
 * All objects supporting these are fine for us, since they fulfill the expected interface.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value supports event methods
 *
 * @memberof Basic:isEventTarget
 * @alias isEventTarget
 * @example
 * isEventTarget(document.body);
 * //=> true
 *
 * isEventTarget(new EventTarget());
 * //=> true
 *
 * isEventTarget({addEventListener : () => {}});
 * //=> false
 **/
export function isEventTarget(value){
	return hasValue(value)
		&& isFunction(value.addEventListener)
		&& isFunction(value.removeEventListener)
		&& isFunction(value.dispatchEvent)
	;
}



/**
 * @namespace Basic:isSelector
 **/

/**
 * Returns if a value is a valid selector, usable in methods such as querySelector
 * and querySelectorAll.
 *
 * The check asks the browser to parse the selector, so it needs a document and throws without one.
 *
 * @param {*} value - the value to check
 * @returns {boolean} true if value is a valid selector
 *
 * @memberof Basic:isSelector
 * @alias isSelector
 * @example
 * isSelector('main > .content:not(.hidden)');
 * //=> true
 *
 * isSelector('main >');
 * //=> false
 **/
export function isSelector(value){
	// almost all values like "null", "undefined" and "NaN" are accepted querySelectors, numbers are not
	value = isNaN(value) ? 0 : value;
	value = orDefault(value, 0, 'str');

	const fragment = globalThis.document.createDocumentFragment();

	try {
		fragment.querySelector(value);
	} catch {
		return false;
	}

	return true;
}



/**
 * @namespace Basic:getPotentialId
 **/

/**
 * Determines if a given value is potentially a valid id for something, because it matches a format of a given
 * prefix, postfix, and id regex and returns the found id, if any.
 *
 * "Potential", because we can only assume by the format, we do not really know if the id matches
 * anything like a database entry, for example.
 *
 * @param {*} value - the value to check (will be stringified)
 * @param {?string} [prefix=''] - a prefix for the id
 * @param {?string} [idRex='[1-9][0-9]*'] - the regex string to use to identify the id part of the value
 * @param {?string} [postfix=''] - a postfix for the id
 * @param {boolean} [maskFixes=true] - usually, prefixes are not treated as regexes and are automatically masked,
 *   if you'd like to define complex pre- and postfixes using regexes, set this to false
 * @returns {?string} if value is potential id according to format, the id is returned as a string,
 *   otherwise the return value is null
 * @throws {SyntaxError} if idRex, or a pre- or postfix with maskFixes=false, is no valid regex
 *
 * @memberof Basic:getPotentialId
 * @alias getPotentialId
 * @see isPotentialId
 * @example
 * getPotentialId('item-42', 'item-');
 * //=> '42'
 *
 * getPotentialId('test_(007)', 'test_(', '[0-9]+', ')');
 * //=> '007'
 *
 * getPotentialId('item-foo', 'item-');
 * //=> null
 **/
export function getPotentialId(value, prefix='', idRex='[1-9][0-9]*', postfix='', maskFixes=true){
	value = `${value}`;
	prefix = orDefault(prefix, '', 'str');
	idRex = orDefault(idRex, '[1-9][0-9]*', 'str');
	postfix = orDefault(postfix, '', 'str');
	maskFixes = orDefault(maskFixes, true, 'bool');

	const mask = str => `${str}`.replace(/([-[\]/{}()*+?.\\^$|])/g, '\\$&');

	// a named group, since unmasked pre- and postfixes may bring groups of their own
	let rex;
	if( maskFixes ){
		rex = new RegExp(`^${mask(prefix)}(?<id>${idRex})${mask(postfix)}$`);
	} else {
		rex = new RegExp(`^${prefix}(?<id>${idRex})${postfix}$`);
	}

	const matches = rex.exec(value);
	return hasValue(matches) ? matches.groups.id : null;
}



/**
 * @namespace Basic:isPotentialId
 **/

/**
 * Determines if a given value is potentially a valid id for something, because it matches a format of a given
 * prefix, postfix, and id regex.
 *
 * "Potential", because we can only assume by the format, we do not really know if the id matches
 * anything like a database entry, for example.
 *
 * @param {*} value - the value to check (will be stringified)
 * @param {?string} [prefix=''] - a prefix for the id
 * @param {?string} [idRex='[1-9][0-9]*'] - the regex string to use to identify the id part of the value
 * @param {?string} [postfix=''] - a postfix for the id
 * @param {boolean} [maskFixes=true] - usually, prefixes are not treated as regexes and are automatically masked,
 *   if you'd like to define complex pre- and postfixes using regexes, set this to false
 * @returns {boolean} true if value is potential id according to format
 * @throws {SyntaxError} if idRex, or a pre- or postfix with maskFixes=false, is no valid regex
 *
 * @memberof Basic:isPotentialId
 * @alias isPotentialId
 * @see getPotentialId
 * @example
 * isPotentialId('item-42', 'item-');
 * //=> true
 *
 * isPotentialId('item-0', 'item-');
 * //=> false
 **/
export function isPotentialId(value, prefix='', idRex='[1-9][0-9]*', postfix='', maskFixes=true){
	return getPotentialId(value, prefix, idRex, postfix, maskFixes) !== null;
}



/**
 * @namespace Basic:min
 **/

/**
 * Applies a lower bound to a value: returns the value, or the lower bound if the value is "smaller".
 * So this returns the "bigger" of the two values, unlike Math.min, which it is not meant to replace.
 *
 * Accepts all values comparable with <.
 *
 * @param {*} value - the value to check
 * @param {*} minValue - the lower bound
 * @returns {*} value or minValue
 *
 * @memberof Basic:min
 * @alias min
 * @see max
 * @see minMax
 * @example
 * min(-5, 0);
 * //=> 0
 *
 * min(5, 0);
 * //=> 5
 **/
export function min(value, minValue){
	return (value < minValue) ? minValue : value;
}



/**
 * @namespace Basic:max
 **/

/**
 * Applies an upper bound to a value: returns the value, or the upper bound if the value is "bigger".
 * So this returns the "smaller" of the two values, unlike Math.max, which it is not meant to replace.
 *
 * Accepts all values comparable with >.
 *
 * @param {*} value - the value to check
 * @param {*} maxValue - the upper bound
 * @returns {*} value or maxValue
 *
 * @memberof Basic:max
 * @alias max
 * @see min
 * @see minMax
 * @example
 * max(500, 100);
 * //=> 100
 *
 * max(50, 100);
 * //=> 50
 **/
export function max(value, maxValue){
	return (value > maxValue) ? maxValue : value;
}



/**
 * @namespace Basic:minMax
 **/

/**
 * Keeps a value between a lower and an upper bound: returns the value if it lies between them, the lower bound if
 * it is "smaller" and the upper bound if it is "bigger". Both bounds may be equal.
 *
 * Accepts all values comparable with > and <.
 *
 * @param {*} minValue - the lower bound
 * @param {*} value - the value to check
 * @param {*} maxValue - the upper bound
 * @returns {*} value, minValue or maxValue
 * @throws {Error} if minValue is larger than maxValue
 *
 * @memberof Basic:minMax
 * @alias minMax
 * @see min
 * @see max
 * @example
 * minMax(-100, 500, 100);
 * //=> 100
 *
 * minMax(-100, -500, 100);
 * //=> -100
 *
 * minMax(-100, 50, 100);
 * //=> 50
 *
 * minMax(100, 50, -100);
 * //=> throws Error('Basic:minMax | minValue can not be larger than maxValue')
 **/
export function minMax(minValue, value, maxValue){
	const __methodName__ = 'minMax';

	assert(minValue <= maxValue, `${MODULE_NAME}:${__methodName__} | minValue can not be larger than maxValue`);

	return min(max(value, maxValue), minValue);
}



/**
 * @namespace Basic:round
 **/

/**
 * Rounds a number to defined precision.
 *
 * Precision 0 rounds to full number, negative precisions count as 0. This is commercial rounding: halves round
 * away from zero, so 2.5 becomes 3 and -2.5 becomes -3 (unlike Math.round, which makes -2.5 into -2).
 * The rounding happens on the decimal notation, so values such as 1.005, which floating point stores as slightly
 * less, round as written.
 *
 * @param {number|string} value - the number to round, strings are parsed as floats
 * @param {number} [precision=0] - the number of digits after the floating point to round to
 * @returns {number} rounded number, NaN and infinite values are returned as they are
 *
 * @memberof Basic:round
 * @alias round
 * @example
 * round(666.66);
 * //=> 667
 *
 * round(0.5555555, 3);
 * //=> 0.556
 *
 * round(1.005, 2);
 * //=> 1.01
 *
 * round(-2.5);
 * //=> -3
 **/
export function round(value, precision=0){
	value = parseFloat(value);
	precision = min(orDefault(precision, 0, 'int'), 0);

	if( !Number.isFinite(value) ) return value;

	const
		// shifting the exponent in the notation, since multiplying by a power of ten adds floating point errors
		shiftDecimals = (number, places) => {
			const [mantissa, exponent='0'] = `${number}`.split('e');
			return Number(`${mantissa}e${Number(exponent) + places}`);
		},
		// rounding the absolute value, since Math.round rounds halves up, toward positive infinity
		rounded = Math.sign(value) * Math.round(shiftDecimals(Math.abs(value), precision))
	;

	return shiftDecimals(rounded, -precision);
}



/**
 * @namespace Basic:Deferred
 **/

/**
 * The status of a Deferred: "pending" until it settles, then "fulfilled" or "rejected" for good.
 *
 * @typedef {"pending"|"fulfilled"|"rejected"} TypeDef_DeferredStatus
 *
 * @memberof Basic
 **/

/**
 * A handler for a fulfilled Deferred, getting the resolution value.
 *
 * @template T
 * @callback TypeDef_DeferredFulfilledHandler
 * @param {T} value - the value the Deferred resolved with
 * @returns {*} anything, becomes the value of the promise returned by "then"
 *
 * @memberof Basic
 **/

/**
 * A handler for a rejected Deferred, getting the rejection reason.
 *
 * @callback TypeDef_DeferredRejectedHandler
 * @param {*} reason - the error/reason the Deferred rejected with
 * @returns {*} anything, becomes the value of the promise returned by "then" or "catch"
 *
 * @memberof Basic
 **/

/**
 * A handler for a settled Deferred, getting no value, whatever the outcome.
 *
 * @callback TypeDef_DeferredSettledHandler
 * @returns {*} anything, ignored unless it is a rejecting promise or the handler throws
 *
 * @memberof Basic
 **/

/**
 * Wraps a promise, so it can be resolved or rejected from outside its executor function. This decouples
 * settling a promise from creating it: a Deferred can be passed around as a reference, for example as a property
 * of a class, representing an async state.
 *
 * Unlike a plain promise, a Deferred tells its state:
 * - "status" holds "pending", "fulfilled" or "rejected",
 * - "isSettled()" returns true once it is fulfilled or rejected,
 * - "provision" may hold a preliminary value, available before the promise has settled.
 *
 * Like a promise, a Deferred settles only once: after the first call of "resolve" or "reject",
 * further calls change neither the promise nor the status. Resolving with another promise or thenable
 * keeps the status "pending" until that one settles, and takes over its outcome.
 *
 * This follows ideas of [jQuery's Deferred](https://api.jquery.com/jQuery.Deferred/) and
 * [Q's deferreds](https://github.com/kriskowal/q/wiki/Coming-from-jQuery#deferreds-promises-resolvers).
 *
 * The methods are bound to their Deferred, so they also work when passed on alone, as in
 * `fetch(url).then(answer.resolve, answer.reject)`.
 *
 * @template T
 *
 * @memberof Basic:Deferred
 * @alias Deferred
 * @example
 * const answer = new Deferred(0);
 *
 * answer.provision;
 * //=> 0
 *
 * answer.then(value => console.log(`answer is ${value}`));
 *
 * answer.resolve(42);
 * answer.status;
 * //=> 'fulfilled'
 * // logs "answer is 42", once the promise's handlers run
 *
 * answer.reject(new Error('too late'));
 * answer.status;
 * //=> 'fulfilled'
 **/
export class Deferred {

	// the wrapped promise's own resolve and reject, from its executor
	/** @type {Function} */
	#resolvePromise;
	/** @type {Function} */
	#rejectPromise;
	// set by the first resolve or reject, the promise itself ignores all later calls just the same
	#isLocked = false;

	/**
	 * @param {?T} [provision=null] - (a) provisional value(s) to use for a newly instantiated Deferred,
	 *   before it has resolved to the actual value(s)
	 **/
	constructor(provision=null){
		/**
		 * The wrapped promise.
		 *
		 * @type {Promise<T>}
		 **/
		this.promise = new Promise((resolve, reject) => {
			this.#resolvePromise = resolve;
			this.#rejectPromise = reject;
		});

		/**
		 * May contain (a) provisional value(s) to use for a newly instantiated Deferred,
		 * before it has resolved to the actual value(s).
		 *
		 * @type {?T}
		 **/
		this.provision = provision;

		/**
		 * Holds the current resolution status, can either be "pending", "fulfilled", or "rejected".
		 *
		 * @type {TypeDef_DeferredStatus}
		 **/
		this.status = DEFERRED_STATUSES.pending;

		// bound, so the methods also work when passed on alone, as in promise.then(deferred.resolve)
		this.resolve = this.resolve.bind(this);
		this.reject = this.reject.bind(this);
		this.isSettled = this.isSettled.bind(this);
	}



	/**
	 * Resolves the wrapped promise with a given value, or with the outcome of a given promise or thenable.
	 * Does nothing if the Deferred has been resolved or rejected before.
	 *
	 * @param {T|PromiseLike<T>} [resolution] - the value to resolve the promise with, or a promise or
	 *   thenable to take the outcome from
	 * @returns {void}
	 **/
	resolve(resolution){
		if( this.#isLocked ) return;
		this.#isLocked = true;

		this.#resolvePromise(resolution);

		// a thenable decides the outcome later, so the status follows the wrapped promise; these handlers
		// count as handling a rejection of it, which then raises no unhandled rejection warning
		if( isFunction(resolution?.then) ){
			this.promise.then(
				() => { this.status = DEFERRED_STATUSES.fulfilled; },
				() => { this.status = DEFERRED_STATUSES.rejected; }
			);
		} else {
			this.status = DEFERRED_STATUSES.fulfilled;
		}
	}



	/**
	 * Rejects the wrapped promise with a given error/reason.
	 * Does nothing if the Deferred has been resolved or rejected before.
	 *
	 * @param {*} [rejection] - the error/reason to reject the promise with
	 * @returns {void}
	 **/
	reject(rejection){
		if( this.#isLocked ) return;
		this.#isLocked = true;

		this.status = DEFERRED_STATUSES.rejected;
		this.#rejectPromise(rejection);
	}



	/**
	 * Returns if the Deferred has settled, being either "fulfilled" or "rejected".
	 *
	 * @returns {boolean} true if the Deferred is no longer "pending"
	 **/
	isSettled(){
		return [DEFERRED_STATUSES.fulfilled, DEFERRED_STATUSES.rejected].includes(this.status);
	}



	/**
	 * Defines handlers for the wrapped promise and returns the result.
	 * Usually, this defines the success handler, while "catch" defines the error handler,
	 * but the second parameter can also be used for the error handler.
	 *
	 * @param {?TypeDef_DeferredFulfilledHandler<T>} [onResolved] - function to call if promise resolves,
	 *   gets resolution value
	 * @param {?TypeDef_DeferredRejectedHandler} [onRejected] - function to call if promise rejects,
	 *   gets reason value
	 * @returns {Promise<*>} a promise for what the called handler returns
	 **/
	then(onResolved, onRejected){
		return this.promise.then(onResolved, onRejected);
	}



	/**
	 * Defines an error handler for the wrapped promise and returns its result.
	 *
	 * @param {?TypeDef_DeferredRejectedHandler} [onRejected] - function to call if promise rejects,
	 *   gets reason value
	 * @returns {Promise<*>} a promise for the resolution value, or what the handler returns on rejection
	 **/
	catch(onRejected){
		return this.promise.catch(onRejected);
	}



	/**
	 * Defines a "settled" handler for the wrapped promise, called without a value, whatever the outcome.
	 *
	 * @param {?TypeDef_DeferredSettledHandler} [onFinally] - function to call if promise settles with any result
	 * @returns {Promise<T>} a promise settling like the wrapped one, unless the handler throws or rejects
	 **/
	finally(onFinally){
		return this.promise.finally(onFinally);
	}

}



/**
 * @namespace Basic:Observable
 **/

/**
 * A subscription to an Observable, called on each change with the new and the old value.
 *
 * @template T
 * @callback TypeDef_ObservableSubscription
 * @param {T} [newValue] - the value just set
 * @param {T} [oldValue] - the value before
 * @returns {void}
 *
 * @memberof Basic
 **/

/**
 * Holds a value and lets functions subscribe to its future changes, with the bare minimum feature set for that.
 *
 * There is no automatic tracking: each subscription is a function, called with the newly set value and the old one.
 * This resembles the observables of MVVM frameworks such as Knockout and Vue.
 *
 * Values count as changed if they are not the same according to Object.is: setting NaN again is no change,
 * replacing an object with an equal copy is one, and changing an object's contents without setting it is none.
 * Subscriptions run synchronously in the order of subscription; one that throws stops the ones after it,
 * and the error surfaces in the call of "setValue", with the new value already set.
 *
 * @template T
 *
 * @memberof Basic:Observable
 * @alias Observable
 * @example
 * const status = new Observable('ok');
 * const subscription = status.subscribe((newValue, oldValue) => console.log(`${oldValue} -> ${newValue}`));
 *
 * status.setValue('failed');
 * // logs "ok -> failed"
 *
 * status.setValue('failed');
 * // logs nothing, the value did not change
 *
 * status.unsubscribe(subscription);
 * status.setValue('ok');
 * // logs nothing, no subscriptions left
 *
 * status.getValue();
 * //=> 'ok'
 **/
export class Observable {

	#__className__ = 'Observable';
	#value;
	#subscriptions;

	/**
	 * @param {T} initialValue - the initial value of the observable, before any changes
	 **/
	constructor(initialValue){
		this.#value = initialValue;
		this.#subscriptions = [];
	}



	/**
	 * Returns the current value.
	 *
	 * @returns {T} the current value
	 **/
	getValue(){
		return this.#value;
	}



	/**
	 * Sets a new value and runs all subscriptions if it changed, or always if forced.
	 *
	 * @param {T} newValue - the new value to set
	 * @param {boolean} [force=false] - usually, setting the same value again will not trigger
	 *   a change, set this to true to force an update
	 * @throws {*} whatever a subscription throws, after the value has been set
	 **/
	setValue(newValue, force=false){
		const
			oldValue = this.#value,
			isNewValue = !Object.is(oldValue, newValue)
		;
		this.#value = newValue;
		if( isNewValue || force ){
			this.#subscriptions.forEach(s => s(newValue, oldValue));
		}
	}



	/**
	 * Registers a given function to be executed on any value change, the subscription receives the new and the old
	 * value on each execution, returns the subscription value, which can later be used to unsubscribe again.
	 * Subscribing the same function again changes nothing.
	 *
	 * @param {TypeDef_ObservableSubscription<T>} subscription - the function to execute on value change
	 * @returns {TypeDef_ObservableSubscription<T>} the subscription value, which can later be used to
	 *   unsubscribe again
	 * @throws {Error} if subscription is not a function
	 **/
	subscribe(subscription){
		const __methodName__ = 'subscribe';
		assert(
			isFunction(subscription),
			`${MODULE_NAME}:${this.#__className__}.${__methodName__} | subscription must be function`
		);
		if( this.#subscriptions.indexOf(subscription) < 0 ){
			this.#subscriptions = [...this.#subscriptions, subscription];
		}
		return subscription;
	}



	/**
	 * Removes a given subscription again, use subscription value returned by "subscribe" here.
	 *
	 * @param {TypeDef_ObservableSubscription<T>} subscription - the subscription to remove
	 **/
	unsubscribe(subscription){
		this.#subscriptions = this.#subscriptions.filter(s => s !== subscription);
	}



	/**
	 * Returns a string representation of the current value.
	 *
	 * @returns {string} the string representation of the current value
	 **/
	toString(){
		return `${this.#value}`;
	}

}
