/**
 * ~ARRAYS~
 *
 * Removing elements from arrays and generating ranges, always as new arrays, never touching the ones passed in.
 *
 * @file
 **/



/**
 * @namespace Arrays
 **/

const MODULE_NAME = 'Arrays';



//###[ IMPORTS ]########################################################################################################

import {
	assert,
	isArray,
	isNumber,
	isString,
	isMap,
	isSet,
	isPlainObject,
	isNullish,
	orDefault,
	round,
} from './basic.js';



//###[ HELPERS ]########################################################################################################

/**
 * Compares two values as SameValueZero, the comparison of `includes`: by identity, except that NaN matches NaN.
 *
 * @param {*} value - the value to compare
 * @param {*} otherValue - the value to compare it with
 * @returns {boolean} true if both are the same value
 * @private
 **/
function isSameValueZero(value, otherValue){
	return (value === otherValue) || (Number.isNaN(value) && Number.isNaN(otherValue));
}



/**
 * Lists the values removeFrom removes one by one for a collection: an array's items, the values of a plain
 * object, a Set or a Map. Anything else is no collection here and removed by identity as a whole.
 *
 * @param {*} value - the value removeFrom got as "from"
 * @returns {?Array<*>} the values to remove, null if the value is no collection
 * @private
 **/
function getCollectionValues(value){
	if( isArray(value) ) return value;
	if( isPlainObject(value) ) return Object.values(value);
	if( isSet(value) || isMap(value) ) return Array.from(value.values());

	return null;
}



/**
 * Tells whether removeFrom removes an item for a value: a string matches the item's string representation,
 * anything else matches by identity.
 *
 * @param {*} item - the element of the target array
 * @param {*} value - the value to remove
 * @returns {boolean} true if the item is to be removed
 * @private
 **/
function matchesRemovalValue(item, value){
	return isString(value) ? (String(item) === value) : isSameValueZero(item, value);
}



/**
 * Counts the decimal places a number is written with, also in exponential notation (1.5e-7 has eight).
 *
 * @param {number} number - the number to count the decimal places of
 * @returns {number} the decimal places, 0 for whole numbers
 * @private
 **/
function countDecimals(number){
	const [mantissa, exponent='0'] = `${number}`.split('e');

	return Math.max((mantissa.split('.')[1] ?? '').length - Number(exponent), 0);
}



//###[ EXPORTS ]########################################################################################################

/**
 * @namespace Arrays:removeFrom
 **/

/**
 * Removes elements from an array, by index, by index range or by value, and returns a new array.
 * The original stays as it is.
 *
 * **By index:** a number as `from` removes the element at that index, together with `to` all elements from `from`
 * up to and including `to`. Negative indices count from the back, -1 being the last element. `from` must not come
 * after `to` if both count from the same end (-1 and -3 throw); with mixed signs, ends that cross on a short array
 * remove nothing. Indices past either end are cut off, as `slice` does, so an index past the end removes nothing.
 * Fractional indices are truncated.
 *
 * **By value:** a string removes every element whose string representation equals it (objects provide one through
 * [toString](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString)).
 * Any other value removes every element identical to it, compared as `includes` does, so NaN matches NaN.
 *
 * **By several values:** an array, a Set, a Map or a plain object as `from` removes each of its values (for a Map
 * and a plain object their values, not their keys), each one as described above. This is how to remove numbers by
 * value: `[3]` instead of `3`. To remove such a collection itself by identity, set `to` to true or put the
 * collection into an array. An empty collection removes nothing. Other iterables, such as a NodeList, are values
 * like any other and removed by identity.
 *
 * @template T
 * @param {Array<T>} target - the array to remove elements from
 * @param {number|string|Array<*>|Set<*>|Map<*,*>|Object<string,*>|*} from - an index (negative counts from the
 *   back), a string to match the elements' string representations, a collection of values to remove each, or any
 *   other value to remove by identity
 * @param {?number|boolean} [to=null] - with an index as `from`, the last index to remove (negative counts from the
 *   back), nullish or false to remove the element at `from` alone; true removes `from` by identity, even a number
 *   or a collection
 * @returns {Array<T>} a new array without the removed elements
 * @throws {Error} if target is not an array
 * @throws {Error} if an index is not finite (NaN or Infinity)
 * @throws {Error} if `from` comes after `to`, both counting from the same end
 *
 * @memberof Arrays:removeFrom
 * @alias removeFrom
 * @example
 * removeFrom(['apple', 'banana', 'cherry', 'date'], 1, 2);
 * //=> ['apple', 'date']
 *
 * removeFrom(['apple', 'banana', 'cherry', 'date'], -2, -1);
 * //=> ['apple', 'banana']
 *
 * removeFrom(['apple', 'banana', 'cherry'], 5);
 * //=> ['apple', 'banana', 'cherry']
 *
 * removeFrom(['apple', 'banana', 'cherry'], -1, -2);
 * //=> throws Error('Arrays:removeFrom | "from" must not come after "to"')
 *
 * removeFrom([404, '404', {toString(){ return '404'; }}, 200], '404');
 * //=> [200]
 *
 * removeFrom([3, 1, 3, 2], [3]);
 * //=> [1, 2]
 *
 * removeFrom([NaN, 0, 1], new Set([NaN, 0]));
 * //=> [1]
 *
 * const selected = ['red', 'blue'];
 * removeFrom([selected, 'red', 'blue'], selected, true);
 * //=> ['red', 'blue']
 **/
export function removeFrom(target, from, to=null){
	const __methodName__ = 'removeFrom';

	assert(isArray(target), `${MODULE_NAME}:${__methodName__} | target is no array`);

	if( isNumber(from) && (to !== true) ){
		to = (isNullish(to) || (to === false)) ? from : to;

		assert(
			Number.isFinite(from) && Number.isFinite(to),
			`${MODULE_NAME}:${__methodName__} | indices must be finite numbers`
		);

		from = Math.trunc(from);
		to = Math.trunc(to);

		assert(
			((from < 0) !== (to < 0)) || (from <= to),
			`${MODULE_NAME}:${__methodName__} | "from" must not come after "to"`
		);

		const
			start = Math.max((from < 0) ? (target.length + from) : from, 0),
			end = Math.min((to < 0) ? (target.length + to) : to, target.length - 1)
		;

		// concat and slice keep holes of sparse arrays, as filter in the other cases skips them
		return (start > end) ? target.slice() : target.slice(0, start).concat(target.slice(end + 1));
	}

	if( isString(from) ) return target.filter(item => !matchesRemovalValue(item, from));

	const values = (to === true) ? null : getCollectionValues(from);

	return isNullish(values)
		? target.filter(item => !isSameValueZero(item, from))
		: target.filter(item => !values.some(value => matchesRemovalValue(item, value)))
	;
}



/**
 * @namespace Arrays:generateRange
 **/

/**
 * Generates a range of numbers or characters, from `from` to `to` in steps of `step`.
 *
 * Two numbers give numbers. A string stands for its first character and makes the range one of characters; a number
 * next to a string is read as a character code (97 is "a"). The range runs backwards if `to` is smaller than `from`.
 * If the steps do not hit `to` exactly, the range ends at the last value before it.
 *
 * Numbers are rounded to the decimal places of `from` and `step`, so steps of 0.1 give 0.3, not the float sum
 * 0.30000000000000004. Characters are whole code points, so an emoji counts as one; fractional character codes are
 * truncated.
 *
 * @param {number|string} from - the first value of the range, a number or a string whose first character is used
 * @param {number|string} to - the value to end at, a number or a string whose first character is used
 * @param {?number} [step=1] - the positive distance between two values, also for ranges running backwards
 * @returns {Array<number>|Array<string>} the range: numbers if `from` and `to` are both numbers, characters otherwise
 * @throws {Error} if `from` or `to` is neither a finite number nor a non-empty string
 * @throws {Error} if a number read as a character code is no valid code point
 * @throws {Error} if `step` is no positive finite number
 *
 * @memberof Arrays:generateRange
 * @alias generateRange
 * @example
 * generateRange(0, 10, 2);
 * //=> [0, 2, 4, 6, 8, 10]
 *
 * generateRange(5, -5, 3.5);
 * //=> [5, 1.5, -2]
 *
 * generateRange(0, 0.5, 0.1);
 * //=> [0, 0.1, 0.2, 0.3, 0.4, 0.5]
 *
 * generateRange('a', 'g', 3);
 * //=> ['a', 'd', 'g']
 *
 * generateRange('Z', 88);
 * //=> ['Z', 'Y', 'X']
 *
 * generateRange('🌑', '🌕');
 * //=> ['🌑', '🌒', '🌓', '🌔', '🌕']
 *
 * generateRange(1, 10, 0);
 * //=> throws Error('Arrays:generateRange | "step" must be a positive finite number')
 **/
export function generateRange(from, to, step=1){
	const __methodName__ = 'generateRange';

	step = orDefault(step, 1, 'float');

	assert(
		Number.isFinite(step) && (step > 0),
		`${MODULE_NAME}:${__methodName__} | "step" must be a positive finite number`
	);

	const
		generatesCharacters = !isNumber(from) || !isNumber(to),
		// a number as it is, a string as the code point of its first character
		toRangeValue = (value, name) => {
			if( isNumber(value) ){
				assert(Number.isFinite(value), `${MODULE_NAME}:${__methodName__} | "${name}" must be finite`);
				assert(
					!generatesCharacters || ((value >= 0) && (value <= 0x10FFFF)),
					`${MODULE_NAME}:${__methodName__} | "${name}" is no valid character code`
				);

				return value;
			}

			assert(
				isString(value) && (value !== ''),
				`${MODULE_NAME}:${__methodName__} | "${name}" must be a number or a non-empty string`
			);

			return value.codePointAt(0);
		}
	;

	from = toRangeValue(from, 'from');
	to = toRangeValue(to, 'to');

	const
		direction = (to < from) ? -1 : 1,
		stepCount = Math.abs(to - from) / step,
		// a relative tolerance, since float division comes out just below a whole count, as 0.3 / 0.1 does
		valueCount = Math.floor(stepCount * (1 + 1e-12)) + 1,
		decimals = Math.max(countDecimals(from), countDecimals(step)),
		range = []
	;

	for( let i = 0; i < valueCount; i++ ){
		// computing each value from the start, since summing up steps adds up float errors
		const value = from + (i * step * direction);

		range.push(generatesCharacters ? String.fromCodePoint(Math.trunc(value)) : round(value, decimals));
	}

	return range;
}
