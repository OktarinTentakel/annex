import type {ExecutionContext} from 'ava';

import test from 'ava';

// in the order of the module and its tests
import {
	removeFrom,
	generateRange,
} from '#annex/arrays.js';



test('removeFrom', (ava:ExecutionContext):void => {
	const
		fruits:Array<string> = ['apple', 'banana', 'cherry', 'date', 'elderberry'],
		selection:Array<string> = ['banana', 'date'],
		filter:Record<string,string> = {color : 'red'},
		labeledStatus:{code:number, toString():string} = {code : 404, toString():string{ return 'not found'; }},
		mixed:Array<unknown> = ['red', filter, selection, 3, labeledStatus]
	;

	// a single index, negative ones counting from the back
	ava.deepEqual(removeFrom(fruits, 1), ['apple', 'cherry', 'date', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, -1), ['apple', 'banana', 'cherry', 'date']);
	ava.deepEqual(removeFrom(fruits, 1.7), ['apple', 'cherry', 'date', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, 1, null), ['apple', 'cherry', 'date', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, 1, false), ['apple', 'cherry', 'date', 'elderberry']);

	// a range, both ends included, with mixed signs as well
	ava.deepEqual(removeFrom(fruits, 0, 2), ['date', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, -3, -2), ['apple', 'banana', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, 3, -1), ['apple', 'banana', 'cherry']);
	ava.deepEqual(removeFrom(fruits, 0, -1), []);

	// the original stays as it is, the result is a new array even with nothing removed
	ava.deepEqual(fruits, ['apple', 'banana', 'cherry', 'date', 'elderberry']);
	ava.not(removeFrom(fruits, 9), fruits);

	// indices past either end are cut off, mixed signs crossing on a short array remove nothing
	ava.deepEqual(removeFrom(fruits, 9), fruits);
	ava.deepEqual(removeFrom(fruits, -9), fruits);
	ava.deepEqual(removeFrom(fruits, 3, 9), ['apple', 'banana', 'cherry']);
	ava.deepEqual(removeFrom(fruits, -9, 1), ['cherry', 'date', 'elderberry']);
	ava.deepEqual(removeFrom(fruits, 4, -3), fruits);
	ava.deepEqual(removeFrom([], 0, -1), []);

	// holes of sparse arrays stay holes
	// eslint-disable-next-line no-sparse-arrays
	ava.is(removeFrom(['apple', , 'cherry', 'date'], -1).length, 3);
	// eslint-disable-next-line no-sparse-arrays
	ava.false(1 in removeFrom(['apple', , 'cherry', 'date'], -1));

	// a string removes elements by their string representation
	ava.deepEqual(removeFrom(['red', 'green', 'red'], 'red'), ['green']);
	ava.deepEqual(removeFrom([404, '404', labeledStatus, 200], '404'), [labeledStatus, 200]);
	ava.deepEqual(removeFrom([404, labeledStatus, 200], 'not found'), [404, 200]);
	ava.is(removeFrom([Symbol('red'), 'red'], 'red').length, 1);

	// anything else by identity, including NaN, null, undefined and functions
	const
		formatPrice:(price:number) => string = (price:number):string => `${price} €`,
		deadline:Date = new Date('2026-12-24T12:00:00Z')
	;
	ava.deepEqual(removeFrom([true, true, false, true], true), [false]);
	ava.deepEqual(removeFrom([deadline, new Date(deadline), 'red'], deadline), [new Date(deadline), 'red']);
	ava.deepEqual(removeFrom([NaN, 0, 1], [NaN]), [0, 1]);
	ava.deepEqual(removeFrom(['red', null, undefined, null], null), ['red', undefined]);
	ava.deepEqual(removeFrom(['red', null, undefined], undefined), ['red', null]);
	ava.deepEqual(removeFrom([formatPrice, undefined, 1], formatPrice), [undefined, 1]);

	// iterables other than the four collections are values like any other
	const items:NodeListOf<Element> = document.querySelectorAll('body');
	ava.deepEqual(removeFrom([items, document.body], items), [document.body]);

	// a collection removes each of its values, strings by representation, everything else by identity
	ava.deepEqual(removeFrom(mixed, ['red', filter, 3]), [selection, labeledStatus]);
	ava.deepEqual(removeFrom(mixed, new Set(['not found', selection])), ['red', filter, 3]);
	ava.deepEqual(
		removeFrom(mixed, new Map<string,unknown>([['color', 'red'], ['filter', filter]])),
		[selection, 3, labeledStatus]
	);
	ava.deepEqual(removeFrom(mixed, {first : 'red', second : 3}), [filter, selection, labeledStatus]);
	ava.deepEqual(removeFrom([1, 2, 3, 'a', true, 2, 1], [1, 2]), [3, 'a', true]);
	ava.deepEqual(removeFrom(mixed, []), mixed);

	// numbers and collections themselves by identity, with to as true or wrapped in an array
	ava.deepEqual(removeFrom([3, 1, 3, 2], 3, true), [1, 2]);
	ava.deepEqual(removeFrom(mixed, selection, true), ['red', filter, 3, labeledStatus]);
	ava.deepEqual(removeFrom(mixed, [selection, filter]), ['red', 3, labeledStatus]);
	ava.deepEqual(removeFrom(mixed, filter, true), ['red', selection, 3, labeledStatus]);

	// the element type carries over
	const remainingFruits:Array<string> = removeFrom(fruits, selection);
	ava.deepEqual(remainingFruits, ['apple', 'cherry', 'elderberry']);

	// targets other than arrays, invalid indices and ranges running backwards throw
	ava.throws(():void => {
		// @ts-expect-error: no array on purpose
		removeFrom({color : 'red'}, 0);
	}, {message : 'Arrays:removeFrom | target is no array'});
	ava.throws(():void => {
		removeFrom(fruits, NaN);
	}, {message : 'Arrays:removeFrom | indices must be finite numbers'});
	ava.throws(():void => {
		removeFrom(fruits, 0, Infinity);
	}, {message : 'Arrays:removeFrom | indices must be finite numbers'});
	ava.throws(():void => {
		removeFrom(fruits, -1, -3);
	}, {message : 'Arrays:removeFrom | "from" must not come after "to"'});
	ava.throws(():void => {
		removeFrom(fruits, 3, 1);
	}, {message : 'Arrays:removeFrom | "from" must not come after "to"'});
});



test('generateRange', (ava:ExecutionContext):void => {
	// numbers, in steps of 1 by default, backwards if to is smaller
	ava.deepEqual(generateRange(1, 4), [1, 2, 3, 4]);
	ava.deepEqual(generateRange(1, 4, null), [1, 2, 3, 4]);
	ava.deepEqual(generateRange(2, -2), [2, 1, 0, -1, -2]);
	ava.deepEqual(generateRange(3, 3), [3]);
	ava.deepEqual(generateRange(0, 10, 2), [0, 2, 4, 6, 8, 10]);

	// steps not hitting the end stop before it
	ava.deepEqual(generateRange(5, -5, 3.5), [5, 1.5, -2]);
	ava.deepEqual(generateRange(0, 10, 4), [0, 4, 8]);

	// fractional steps, rounded to the decimals of from and step
	ava.deepEqual(generateRange(0, 1, 0.1), [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
	ava.deepEqual(generateRange(0, 0.3, 0.1), [0, 0.1, 0.2, 0.3]);
	ava.deepEqual(generateRange(0.25, 1, 0.5), [0.25, 0.75]);
	ava.deepEqual(generateRange(1, 0, 0.25), [1, 0.75, 0.5, 0.25, 0]);

	// characters, a string standing for its first one, numbers next to strings as character codes
	ava.deepEqual(generateRange('a', 'g', 3), ['a', 'd', 'g']);
	ava.deepEqual(generateRange('Z', 88), ['Z', 'Y', 'X']);
	ava.deepEqual(generateRange(105, 'ggg'), ['i', 'h', 'g']);
	ava.deepEqual(generateRange('a', 'g', 1.5), ['a', 'b', 'd', 'e', 'g']);

	// whole code points, so emoji count as one character
	ava.deepEqual(generateRange('🌑', '🌕'), ['🌑', '🌒', '🌓', '🌔', '🌕']);
	ava.deepEqual(generateRange('😀😁', 0x1F601), ['😀', '😁']);

	// invalid boundaries and steps throw
	ava.throws(():void => {
		generateRange('a', '', 3);
	}, {message : 'Arrays:generateRange | "to" must be a number or a non-empty string'});
	ava.throws(():void => {
		// @ts-expect-error: no boundary on purpose
		generateRange(1);
	}, {message : 'Arrays:generateRange | "to" must be a number or a non-empty string'});
	ava.throws(():void => {
		// @ts-expect-error: neither number nor string on purpose
		generateRange(null, 'p');
	}, {message : 'Arrays:generateRange | "from" must be a number or a non-empty string'});
	ava.throws(():void => {
		generateRange(NaN, 3);
	}, {message : 'Arrays:generateRange | "from" must be finite'});
	ava.throws(():void => {
		generateRange(0, Infinity);
	}, {message : 'Arrays:generateRange | "to" must be finite'});
	ava.throws(():void => {
		generateRange(-1, 'a');
	}, {message : 'Arrays:generateRange | "from" is no valid character code'});
	ava.throws(():void => {
		generateRange(1, 10, 0);
	}, {message : 'Arrays:generateRange | "step" must be a positive finite number'});
	ava.throws(():void => {
		generateRange(10, 1, -1);
	}, {message : 'Arrays:generateRange | "step" must be a positive finite number'});
	ava.throws(():void => {
		generateRange(1, 10, NaN);
	}, {message : 'Arrays:generateRange | "step" must be a positive finite number'});
});
