import type {ExecutionContext} from 'ava';
import type {TypeDef_DeferredStatus, TypeDef_ObservableSubscription} from '#annex/basic.js';

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import test from 'ava';

// in the order of the module and its tests
import {
	assert,
	attempt,
	hasValue,
	size,
	isEmpty,
	isNullish,
	hasMembers,
	orDefault,
	getType,
	isA,
	isBoolean,
	isNumber,
	isBigInt,
	isInt,
	isSafeInt,
	isFloat,
	isNaN,
	isString,
	isSymbol,
	isFunction,
	isObject,
	isPlainObject,
	isArray,
	isDate,
	isError,
	isGenerator,
	isIterator,
	isRegExp,
	isSet,
	isWeakSet,
	isMap,
	isWeakMap,
	isDocument,
	isElement,
	isSvg,
	isCollection,
	isNodeList,
	isWindow,
	isUrl,
	isUrlSearchParams,
	isEventTarget,
	isSelector,
	getPotentialId,
	isPotentialId,
	min,
	max,
	minMax,
	round,
	Deferred,
	Observable,
} from '#annex/basic.js';



type TypeName = ReturnType<typeof getType>;

const exampleSvg:string = readFileSync(join(import.meta.dirname, 'assets', 'img', 'example.svg'), 'utf8');



// a value of every type getType tells apart, with the name it reports, for the tests of getType and isA
function createTypeSamples():Array<[unknown, TypeName]>{
	const
		container:HTMLElement = document.createElement('div'),
		map:Map<string,number> = new Map([['a', 1]])
	;
	container.innerHTML = exampleSvg;

	return [
		[true, 'boolean'],
		[42.42, 'number'],
		['b', 'string'],
		[{a : 'b'}, 'object'],
		[[1, 2, 3], 'array'],
		[():number => 42.42, 'function'],
		[async ():Promise<void> => {}, 'function'],
		[function*():Generator<number>{ yield 1; }, 'function'],
		[async function*():AsyncGenerator<number>{ yield 1; }, 'function'],
		[new Date(), 'date'],
		[/[a-z0-9]/g, 'regexp'],
		[new Set([1, 2, 3]), 'set'],
		[map, 'map'],
		[map.values(), 'iterator'],
		[new URL('', window.location.origin), 'url'],
		[new URLSearchParams(), 'urlsearchparams'],
		[document, 'htmldocument'],
		[document.querySelectorAll('.test'), 'nodelist'],
		[document.createElement('div'), 'htmlelement'],
		[document.createElement('p'), 'htmlelement'],
		[document.createElement('body'), 'htmlelement'],
		[container.querySelector('svg'), 'svgelement'],
	];
}



test('assert', (ava:ExecutionContext):void => {
	const quantity:number = 3;

	// nothing happens if the condition holds
	ava.notThrows(():void => {
		assert(Number.isInteger(quantity), 'Cart:addItem | quantity must be an integer');
	});
	ava.notThrows(():void => {
		assert(Array.isArray([]), 'Cart:addItem | items must be an array');
	});

	// an error with the message if it does not
	ava.throws(():void => {
		assert(quantity < 3, 'Cart:addItem | quantity must be below 3');
	}, {message : 'Cart:addItem | quantity must be below 3'});
	ava.throws(():void => {
		assert(Array.isArray({a : 1}), 'Cart:addItem | items must be an array');
	}, {message : 'Cart:addItem | items must be an array'});

	// a generic message if none is given
	ava.throws(():void => {
		assert(false);
	}, {message : 'assert exception: assertion failed'});
});



test('attempt', async (ava:ExecutionContext):Promise<void> => {
	let parsed:unknown = null;

	// true if the closure ran through, false if it threw
	ava.true(attempt(():void => { parsed = JSON.parse('[{"a" : {"b" : "c"}}]'); }));
	ava.deepEqual(parsed, [{a : {b : 'c'}}]);

	ava.false(attempt(():void => { parsed = JSON.parse('{a : new Date()}'); }));
	ava.deepEqual(parsed, [{a : {b : 'c'}}]);

	// @ts-expect-error: undeclared on purpose, the closure throws a ReferenceError
	ava.false(attempt(():number => undeclaredVariable + 1));

	// typical use: a fallback for what fails
	let settings:unknown = null;
	if( !attempt(():void => { settings = JSON.parse('{broken'); }) ){
		settings = {};
	}
	ava.deepEqual(settings, {});

	ava.throws(():void => {
		// @ts-expect-error: no function on purpose
		attempt(42);
	}, {message : 'Basic:attempt | closure is no function'});

	// the closure runs synchronously, so an async error is not caught
	let later:Promise<void> = Promise.resolve();
	ava.true(attempt(():void => { later = Promise.reject(new Error('later')); }));
	await ava.throwsAsync(later, {message : 'later'});
});



test('hasValue', (ava:ExecutionContext):void => {
	let notAssigned:undefined;

	// true if all arguments are neither undefined nor null
	ava.true(hasValue(1));
	ava.true(hasValue(1, 'abc'));
	ava.true(hasValue(0, '', false));

	// false as soon as one of them is
	ava.false(hasValue(notAssigned));
	ava.false(hasValue(undefined));
	ava.false(hasValue(null));
	ava.false(hasValue(notAssigned, 1, 'abc'));

	// false without arguments, since there is nothing that has a value
	ava.false(hasValue());
});



test('size', (ava:ExecutionContext):void => {
	// strings count characters, an emoji as one, unless countStringCharacters is false
	ava.is(size(''), 0);
	ava.is(size('none'), 4);
	ava.is(size('日本国💩👻'), 5);
	ava.is(size('日本国💩👻', false), 7);

	// arrays, sets, maps and node lists count their entries, objects their own keys
	ava.is(size([]), 0);
	ava.is(size(['a', 'b', 'c']), 3);
	ava.is(size({}), 0);
	ava.is(size({a : 1, b : new Date(), c : [1, 2, 3]}), 3);
	ava.is(size(new Set()), 0);
	ava.is(size(new Set(['a', 'b', 'c'])), 3);
	ava.is(size(new Map()), 0);
	ava.is(size(new Map<unknown,unknown>([[1, 1], [new Date(), new Date()], ['foo', 'bar']])), 3);
	ava.is(size(document.querySelectorAll('body')), 1);

	// iterators and generators count what is left, and are used up by that
	const
		generator:Generator<number> = (function*():Generator<number>{ yield 1; yield 2; yield 3; })(),
		iterator:SetIterator<string> = new Set(['a', 'b', 'c']).values()
	;

	ava.is(size(new Set(['a', 'b', 'c']).values()), 3);
	ava.is(size(new Map([['a', 1], ['b', 2], ['c', 3]]).values()), 3);
	ava.is(size(generator), 3);
	ava.is(size(generator), 0);
	iterator.next();
	ava.is(size(iterator), 2);
	ava.is(size(iterator), 0);

	// anything else has no size
	ava.is(size(0), null);
	ava.is(size(1), null);
	ava.is(size(null), null);
	ava.is(size(undefined), null);
});



test('isEmpty', (ava:ExecutionContext):void => {
	let notAssigned:undefined;

	// undefined, null, '', 0 and empty collections are empty
	ava.true(isEmpty(notAssigned));
	ava.true(isEmpty(notAssigned, 0, '', {}, [], new Set()));
	ava.true(isEmpty(new Map()));

	// more empty values through objects with the key __empty__, merged
	ava.true(isEmpty(
		notAssigned, 0, '',
		{__empty__ : [false]},
		[], {}, new Set(), 'none', false,
		{__empty__ : ['none']}
	));

	// all arguments have to be empty
	ava.false(isEmpty(0, '', 1));

	// filled collections are not
	ava.false(isEmpty({a : 'a'}));
	ava.false(isEmpty(new Set([42])));
	ava.false(isEmpty([true]));
	ava.false(isEmpty(new Map([['a', 'b']])));
});



test('isNullish', (ava:ExecutionContext):void => {
	let notAssigned:undefined;

	// undefined and null are nullish
	ava.true(isNullish(notAssigned));
	ava.true(isNullish(notAssigned, null));

	// more nullish values through objects with the key __nullish__, merged
	ava.true(isNullish(
		notAssigned, null, '',
		{__nullish__ : [false]},
		null, '', false,
		{__nullish__ : ['']}
	));

	// all arguments have to be nullish
	ava.false(isNullish(notAssigned, null, 1));
});



test('hasMembers', (ava:ExecutionContext):void => {
	const point:Record<string,number> = {x : 1, y : 2, z : 3};

	// true if all named members are there and not nullish
	ava.true(hasMembers(point, ['x', 'y', 'z']));
	ava.true(hasMembers(point, 'x'));
	ava.true(hasMembers(console, ['log']));
	ava.true(hasMembers(window, ['location', 'parent']));

	// false if one is missing
	ava.false(hasMembers(point, ['x', 'y', 'w']));
	ava.false(hasMembers(window, ['foobar']));

	// a nullish object has no members, which is enough if none are asked for
	ava.false(hasMembers(null, ['x']));
	ava.false(hasMembers(undefined, ['x']));
	ava.true(hasMembers(null, []));
});



test('orDefault', (ava:ExecutionContext):void => {
	// the default for undefined, null and the additional empty values
	ava.is(orDefault(null, 'fluffy', 'str'), 'fluffy');
	ava.is(orDefault('none', 'kittens!', 'string', ['', 'none']), 'kittens!');

	// the default is not cast
	ava.is(orDefault(null, 42, 'str'), 42);

	// other values are cast by name
	ava.is(orDefault('2', 42, 'int'), 2);
	ava.is(orDefault(42, 1.1, 'float'), 42);
	ava.false(orDefault(0, true, 'bool'));
	ava.deepEqual(orDefault('a', [1, 2, 3], 'array'), ['a']);

	// or by a function
	const birthday:Date = orDefault('1983-03-16', '1970-01-01', (value:string):Date => new Date(value));
	ava.is(birthday.getFullYear(), 1983);

	// the cast result is not checked again
	ava.is(orDefault('abc', 42, 'int'), NaN);

	// @ts-expect-error: caster names are case-insensitive, the type lists the lower case ones only
	ava.is(orDefault('42', 0, 'INT'), 42);

	// unknown casters leave the value as it is
	// @ts-expect-error: no caster on purpose
	ava.is(orDefault('42', 0, 42), '42');
	// @ts-expect-error: unknown caster name on purpose
	ava.is(orDefault('42', 0, 'unknown'), '42');
});



test('getType', (ava:ExecutionContext):void => {
	for( const [value, typeName] of createTypeSamples() ){
		ava.is(getType(value), typeName, `a ${typeName} sample`);
	}

	ava.not(getType(/[a-z0-9]/g), 'string');
	ava.not(getType('b'), 'date');

	// undefined and null name themselves, boxed primitives and promises are objects
	ava.is(getType(undefined), 'undefined');
	ava.is(getType(null), 'null');
	ava.is(getType(new Number(1)), 'object');
	ava.is(getType(Promise.resolve()), 'object');
});



test('isA', (ava:ExecutionContext):void => {
	for( const [value, typeName] of createTypeSamples() ){
		ava.true(isA(value, typeName), `a ${typeName} sample`);
	}

	ava.false(isA('b', 'date'));
	ava.false(isA([], 'object'));

	// @ts-expect-error: type names are case-insensitive, the type lists the lower case ones only
	ava.true(isA(1, 'NUMBER'));

	// @ts-expect-error: unknown type name on purpose, which logs a warning
	ava.false(isA(/[a-z0-9]/g, 'foobar'));
});



test('isBoolean', (ava:ExecutionContext):void => {
	ava.true(isBoolean(true));
	ava.true(isBoolean(false));

	ava.false(isBoolean('true'));
	ava.false(isBoolean(5));
});



test('isNumber', (ava:ExecutionContext):void => {
	ava.true(isNumber(42));
	ava.true(isNumber(42.42));

	// NaN is of the type number as well
	ava.true(isNumber(NaN));

	ava.false(isNumber('13'));
	ava.false(isNumber(true));
});



test('isBigInt', (ava:ExecutionContext):void => {
	ava.true(isBigInt(BigInt('9007199254740991')));
	ava.true(isBigInt(BigInt('0x1fffffffffffff')));

	ava.false(isBigInt(9007199254740991));
	ava.false(isBigInt(0));
});



test('isInt', (ava:ExecutionContext):void => {
	ava.true(isInt(42));
	ava.true(isInt(-0));
	ava.true(isInt(1e21));

	ava.false(isInt(42.42));
	ava.false(isInt('42'));
	ava.false(isInt(true));
	ava.false(isInt(NaN));
	ava.false(isInt(Infinity));
});



test('isSafeInt', (ava:ExecutionContext):void => {
	// integers JS represents exactly, up to the safe limits
	ava.true(isSafeInt(42));
	ava.true(isSafeInt(-0));
	ava.true(isSafeInt(Number.MAX_SAFE_INTEGER));
	ava.true(isSafeInt(Number.MIN_SAFE_INTEGER));

	// integers beyond them, which have lost precision
	ava.false(isSafeInt(2 ** 53));
	ava.false(isSafeInt(-(2 ** 53)));
	ava.false(isSafeInt(1e21));

	ava.false(isSafeInt(42.42));
	ava.false(isSafeInt('42'));
	ava.false(isSafeInt(true));
	ava.false(isSafeInt(NaN));
	ava.false(isSafeInt(Infinity));
});



test('isFloat', (ava:ExecutionContext):void => {
	// every number usable in calculations, integers included, and Infinity
	ava.true(isFloat(42.42));
	ava.true(isFloat(42));
	ava.true(isFloat(Infinity));

	ava.false(isFloat('42.42'));
	ava.false(isFloat(true));
	ava.false(isFloat(NaN));
});



test('isNaN', (ava:ExecutionContext):void => {
	// by default only the value NaN itself
	ava.true(isNaN(NaN));
	ava.true(isNaN(parseInt('abc', 10)));

	ava.false(isNaN('abc'));
	ava.false(isNaN('42'));
	ava.false(isNaN(new Date()));
	ava.false(isNaN(/abc/g));

	// with checkForIdentity false, everything that cannot be coerced to a number
	ava.true(isNaN('abc', false));
	ava.false(isNaN('42', false));
});



test('isString', (ava:ExecutionContext):void => {
	ava.true(isString('foo'));
	ava.true(isString(Symbol('bar').toString()));

	ava.false(isString(Symbol('foo')));
	ava.false(isString(0));
	ava.false(isString(new String('foo')));
});



test('isSymbol', (ava:ExecutionContext):void => {
	ava.true(isSymbol(Symbol('foo')));
	ava.true(isSymbol(Symbol(42)));

	ava.false(isSymbol(Symbol('foo').description));
	ava.false(isSymbol(0));
});



test('isFunction', (ava:ExecutionContext):void => {
	function declared():boolean{
		return true;
	}

	ava.true(isFunction(declared));
	ava.true(isFunction(():boolean => false));
	ava.true(isFunction(async ():Promise<void> => {}));
	ava.true(isFunction(Array.prototype.map));
	ava.true(isFunction(class {}));

	ava.false(isFunction('function(){}'));
	ava.false(isFunction({call : ():void => {}}));
});



test('isObject', (ava:ExecutionContext):void => {
	class Point {}

	// objects without a more specific type
	ava.true(isObject({}));
	ava.true(isObject(new Point()));
	ava.true(isObject(new Object(42)));

	ava.false(isObject(new Date()));
	ava.false(isObject([]));
	ava.false(isObject(42));
	ava.false(isObject(null));
});



test('isPlainObject', (ava:ExecutionContext):void => {
	ava.true(isPlainObject({}));
	ava.true(isPlainObject({a : 1, b : new Date()}));
	ava.true(isPlainObject(new Object()));

	// objects built by a function or a class are not plain
	const FunctionConstructed:new () => object = function Foo():void{} as unknown as new () => object;
	class ClassConstructed {}

	ava.false(isPlainObject(new FunctionConstructed()));
	ava.false(isPlainObject(new ClassConstructed()));
	ava.false(isPlainObject(document.createElement('div')));
	ava.false(isPlainObject(Math));

	// neither are objects without prototype
	ava.false(isPlainObject(Object.create(null)));

	ava.false(isPlainObject(null));
	ava.false(isPlainObject(42));
	ava.false(isPlainObject('42'));
	ava.false(isPlainObject(new Number(42)));
});



test('isArray', (ava:ExecutionContext):void => {
	ava.true(isArray([1, 2, {}, []]));
	ava.true(isArray(Array.from(new Set([1, 2, 3]))));

	ava.false(isArray(new Set([1, 2, 3])));
	ava.false(isArray(new Set([1, 2, 3]).values()));
});



test('isDate', (ava:ExecutionContext):void => {
	ava.true(isDate(new Date()));
	ava.true(isDate(new Date('1983-03-16')));

	ava.false(isDate(Date.now()));
	ava.false(isDate('1983-03-16'));
});



test('isError', (ava:ExecutionContext):void => {
	class ValidationError extends Error {}

	// anything can be thrown, not only errors
	let thrown:unknown = null;
	try {
		throw 'failed';
	} catch(error:unknown){
		thrown = error;
	}

	ava.true(isError(new Error()));
	ava.true(isError(new ValidationError('invalid')));

	ava.false(isError(thrown));
	ava.false(isError('error'));
});



test('isGenerator', (ava:ExecutionContext):void => {
	function* countToThree():Generator<number>{
		yield 1;
		yield 2;
		yield 3;
	}

	function* countForever():Generator<number>{
		let i:number = 0;

		while( true ){
			yield i++;
		}
	}

	ava.true(isGenerator(countToThree()));
	ava.true(isGenerator(countForever()));

	// neither the generator function nor its results are generators
	ava.false(isGenerator(countToThree));
	ava.false(isGenerator(countToThree().next()));
	ava.false(isGenerator(countForever().return(42)));
});



test('isIterator', (ava:ExecutionContext):void => {
	ava.true(isIterator([1, 2, 3].values()));
	ava.true(isIterator('bar'.matchAll(/bar/g)));

	// iterables are no iterators themselves
	ava.false(isIterator(new Set([1, 2, 3])));
	ava.false(isIterator('bar'));
});



test('isRegExp', (ava:ExecutionContext):void => {
	ava.true(isRegExp(/^foo$/));
	ava.true(isRegExp(new RegExp('^bar$')));

	ava.false(isRegExp('^foo$'));
	ava.false(isRegExp(42));
});



test('isSet', (ava:ExecutionContext):void => {
	ava.true(isSet(new Set([1, 2, 3])));
	ava.true(isSet(new Set(Array.from(new Set([1, 2, 3])))));

	ava.false(isSet([1, 2, 3]));
	ava.false(isSet(new WeakSet([new Date()])));
});



test('isWeakSet', (ava:ExecutionContext):void => {
	ava.true(isWeakSet(new WeakSet([{}, [], new Date()])));
	ava.true(isWeakSet(new WeakSet(Array.from(new Set([{}, [], new Date()])))));

	ava.false(isWeakSet([{}, [], new Date()]));
	ava.false(isWeakSet(new Set([1, 2, 3])));
});



test('isMap', (ava:ExecutionContext):void => {
	ava.true(isMap(new Map(Object.entries({a : 'a', b : 'b'}))));
	ava.true(isMap(new Map([[Symbol('key'), 'value']])));

	ava.false(isMap({a : 'a', b : 'b'}));
	ava.false(isMap(new WeakMap([[{}, 'value']])));
});



test('isWeakMap', (ava:ExecutionContext):void => {
	ava.true(isWeakMap(new WeakMap<object,string>([[{}, 'a'], [[], 'b'], [new Date(), 'c']])));
	ava.true(isWeakMap(new WeakMap()));

	ava.false(isWeakMap({a : 'a', b : 'b'}));
	ava.false(isWeakMap(new Map(Object.entries({a : 'a', b : 'b'}))));
});



test('isDocument', (ava:ExecutionContext):void => {
	ava.true(isDocument(document));
	// in a frame, the parent's document; in jsdom, the parent is the window itself
	ava.true(isDocument(window.parent.document));

	ava.false(isDocument(window));
	ava.false(isDocument(document.body));
});



test('isElement', (ava:ExecutionContext):void => {
	ava.true(isElement(document.body));
	ava.true(isElement(document.querySelector('body')));
	ava.true(isElement(document.createElement('div')));

	ava.false(isElement(document));
	ava.false(isElement(new CustomEvent('test')));
	ava.false(isElement({a : 1}));
});



test('isSvg', (ava:ExecutionContext):void => {
	const container:HTMLElement = document.createElement('div');
	container.innerHTML = exampleSvg;

	ava.true(isSvg(container.querySelector('svg')));

	// an element named svg is no svg without the svg namespace
	ava.false(isSvg(document.createElement('svg')));
	ava.false(isSvg(document.body));
	ava.false(isSvg(document));
});



test('isCollection', (ava:ExecutionContext):void => {
	const container:HTMLElement = document.body.appendChild(document.createElement('div'));

	ava.true(isCollection(document.body.children));
	ava.true(isCollection(container.children));

	ava.false(isCollection(document.body.childNodes));
	ava.false(isCollection([document.body]));
});



test('isNodeList', (ava:ExecutionContext):void => {
	const container:HTMLElement = document.body.appendChild(document.createElement('div'));

	ava.true(isNodeList(document.body.childNodes));
	ava.true(isNodeList(container.childNodes));
	ava.true(isNodeList(document.querySelectorAll('body')));

	ava.false(isNodeList(document.body.children));
	ava.false(isNodeList([document.body]));
});



test('isWindow', (ava:ExecutionContext):void => {
	ava.true(isWindow(window));
	// in a frame, the parent window; in jsdom, the window itself
	ava.true(isWindow(window.parent));

	ava.false(isWindow(document));
	ava.false(isWindow(document.body));
});



test('isUrl', (ava:ExecutionContext):void => {
	ava.true(isUrl(new URL('', window.location.origin)));
	ava.true(isUrl(new URL('https://example.com')));

	// strings are no URL objects, however they look
	ava.false(isUrl('https://example.com'));
	ava.false(isUrl(window.location.origin));
});



test('isUrlSearchParams', (ava:ExecutionContext):void => {
	ava.true(isUrlSearchParams(new URLSearchParams()));
	ava.true(isUrlSearchParams(new URL('', window.location.origin).searchParams));

	ava.false(isUrlSearchParams('?foo=bar&bar=foo'));
	ava.false(isUrlSearchParams({foo : 'bar', bar : 'foo'}));
});



test('isEventTarget', (ava:ExecutionContext):void => {
	ava.true(isEventTarget(document));
	ava.true(isEventTarget(document.body));
	ava.true(isEventTarget(document.querySelector('body')));
	ava.true(isEventTarget(document.createElement('div')));
	ava.true(isEventTarget(new EventTarget()));

	// an object with all three methods counts as well
	ava.true(isEventTarget({
		addEventListener():void{},
		removeEventListener():void{},
		dispatchEvent():void{},
	}));

	ava.false(isEventTarget(new CustomEvent('test')));
	ava.false(isEventTarget({a : 1}));
	ava.false(isEventTarget({addEventListener():void{}}));
});



test('isSelector', (ava:ExecutionContext):void => {
	ava.true(isSelector('a'));
	ava.true(isSelector('#test'));
	ava.true(isSelector('div ~ div'));
	ava.true(isSelector('button.btn[data-foobar][class*="test"]'));

	ava.false(isSelector('> body'));
	ava.false(isSelector('$test'));
	ava.false(isSelector(42));
	ava.false(isSelector(NaN));
	ava.false(isSelector(null));
});



test('getPotentialId', (ava:ExecutionContext):void => {
	// by default a positive integer without leading zeros
	ava.is(getPotentialId('42'), '42');
	ava.is(getPotentialId('0666'), null);

	// with a prefix and a postfix around it, masked unless maskFixes is false
	ava.is(getPotentialId('prefix-42', 'prefix-'), '42');
	ava.is(getPotentialId('test_(42)', 'test_(', '[0-9]+', ')'), '42');
	ava.is(getPotentialId('b42', '(a|b)', null, null, false), '42');
	ava.is(getPotentialId('c42', '(a|b)', null, null, false), null);

	// a custom id regex
	ava.is(getPotentialId('prefix-042_postfix', 'prefix-', '[0-9]+', '_postfix'), '042');
	ava.is(getPotentialId('prefix-042_postfix', 'prefix-', null, '_postfix'), null);

	ava.throws(():void => {
		getPotentialId('42', null, '[0-9');
	}, {instanceOf : SyntaxError});
});



test('isPotentialId', (ava:ExecutionContext):void => {
	ava.true(isPotentialId('666'));
	ava.true(isPotentialId('prefix-042', 'prefix-', '[0-9]+'));
	ava.true(isPotentialId('42_postfix', null, null, '_postfix'));

	ava.false(isPotentialId('0666'));
	ava.false(isPotentialId('prefix-042_postfix', 'prefix-', null, '_postfix'));
});



test('min', (ava:ExecutionContext):void => {
	// the value, if it is not below the bound
	ava.is(min(-150.5, -200), -150.5);
	ava.is(min(13, 13), 13);

	// the bound, if the value is below it
	ava.is(min(1, 5), 5);
	ava.is(min(42.42, 666.66), 666.66);
	ava.is(min(-42.42, 666), 666);

	// anything comparable with <
	ava.is(min('a', 'b'), 'b');
});



test('max', (ava:ExecutionContext):void => {
	// the value, if it is not above the bound
	ava.is(max(-150.5, -3), -150.5);
	ava.is(max(13, 13), 13);

	// the bound, if the value is above it
	ava.is(max(10, 5), 5);
	ava.is(max(100000000000, 666.66), 666.66);
	ava.is(max(666, -42.42), -42.42);

	// anything comparable with >
	ava.is(max('zzz', 'b'), 'b');
});



test('minMax', (ava:ExecutionContext):void => {
	// the value, if it lies between the bounds
	ava.is(minMax(1, 5, 10), 5);

	// the bound the value crosses
	ava.is(minMax(42.42, 100000000000, 666.66), 666.66);
	ava.is(minMax(-150.5, -200, -3), -150.5);
	ava.is(minMax('a', 'zzz', 'b'), 'b');

	// both bounds may be equal
	ava.is(minMax(13, 13, 13), 13);
	ava.is(minMax(-42.42, 666, -42.42), -42.42);

	ava.throws(():void => {
		minMax(-100, -150, -200);
	}, {message : 'Basic:minMax | minValue can not be larger than maxValue'});
});



test('round', (ava:ExecutionContext):void => {
	// to full numbers by default, otherwise to the given decimals
	ava.is(round(-666.66), -667);
	ava.is(round(0.1), 0);
	ava.is(round(0.55555, 3), 0.556);
	ava.is(round(42.42, 2), 42.42);
	ava.is(round(-42.42, 1), -42.4);
	ava.is(round(0.55555, 10), 0.55555);

	// commercial rounding: halves away from zero
	ava.is(round(2.5), 3);
	ava.is(round(-2.5), -3);
	ava.is(round(-2.4), -2);
	ava.is(round(-0.4), 0);

	// as written, despite floating point
	ava.is(round(1.005, 2), 1.01);
	ava.is(round(1.255, 2), 1.26);
	ava.is(round(-1.005, 2), -1.01);

	// numbers in exponential notation
	ava.is(round(1e-7, 2), 0);
	ava.is(round(1.23e21, 2), 1.23e21);

	// strings are parsed, negative precisions count as 0
	ava.is(round('42.42', 1), 42.4);
	ava.is(round(1234.5678, -2), 1235);

	// NaN and infinite values as they are
	ava.is(round(Infinity, 2), Infinity);
	ava.is(round(NaN, 2), NaN);
});



test('Deferred', async (ava:ExecutionContext):Promise<void> => {
	// resolved from outside, the handlers get the value
	const
		answer:Deferred<Record<string,number>> = new Deferred(),
		statusesWhenSettled:Array<TypeDef_DeferredStatus> = [],
		handled:Promise<number> = answer.then((value:Record<string,number>):number => value.result),
		finalized:Promise<Record<string,number>> = answer.finally(():void => { statusesWhenSettled.push(answer.status); })
	;

	ava.is(answer.status, 'pending');
	ava.false(answer.isSettled());

	answer.resolve({result : 42});

	ava.is(await handled, 42);
	await finalized;
	ava.deepEqual(statusesWhenSettled, ['fulfilled']);
	ava.true(answer.isSettled());

	// rejected from outside, catch gets the reason
	const failure:Deferred<boolean> = new Deferred();
	const caught:Promise<string> = failure.catch((error:Error):string => error.message);

	failure.reject(new Error('blimey!'));

	ava.is(await caught, 'blimey!');
	ava.is(failure.status, 'rejected');

	// the second handler of then handles a rejection as well
	const refusal:Deferred<unknown> = new Deferred();
	const refused:Promise<unknown> = refusal.then(():string => 'fulfilled', (reason:unknown):unknown => reason);

	refusal.reject(42);

	ava.is(await refused, 42);

	// the wrapped promise works with Promise.all and the like
	ava.deepEqual(await Promise.all([answer.promise]), [{result : 42}]);
	ava.deepEqual(
		(await Promise.allSettled([answer.promise, refusal.promise])).map((result:PromiseSettledResult<unknown>):string => {
			return result.status;
		}),
		['fulfilled', 'rejected']
	);

	// settles once
	const
		resolved:Deferred<number> = new Deferred(13),
		rejected:Deferred<number> = new Deferred()
	;

	ava.is(resolved.provision, 13);
	ava.is(resolved.status, 'pending');

	resolved.resolve(42);
	resolved.reject(new Error('too late'));
	resolved.resolve(23);
	ava.is(resolved.status, 'fulfilled');
	ava.is(await resolved.promise, 42);

	rejected.reject(new Error('first'));
	rejected.resolve(42);
	ava.is(rejected.status, 'rejected');
	await ava.throwsAsync(rejected.promise, {message : 'first'});

	// follows a thenable
	const
		fulfilling:Deferred<number> = new Deferred(),
		rejecting:Deferred<number> = new Deferred(),
		inner:Deferred<number> = new Deferred()
	;

	fulfilling.resolve(inner.promise);
	rejecting.resolve(Promise.reject(new Error('inner')));
	ava.is(fulfilling.status, 'pending');
	ava.is(rejecting.status, 'pending');

	// a reject after the first resolve changes nothing, even while the status is still pending
	fulfilling.reject(new Error('too late'));

	inner.resolve(42);
	ava.is(await fulfilling.promise, 42);
	ava.is(fulfilling.status, 'fulfilled');

	await ava.throwsAsync(rejecting.promise, {message : 'inner'});
	ava.is(rejecting.status, 'rejected');

	const finallyResult:number = await fulfilling.finally(():number => 23);
	ava.is(finallyResult, 42);

	// methods passed on alone stay bound to their Deferred
	const
		passedResolved:Deferred<number> = new Deferred(),
		passedRejected:Deferred<number> = new Deferred(),
		{resolve, isSettled}:Deferred<number> = passedResolved
	;

	resolve(42);
	ava.true(isSettled());
	ava.is(await passedResolved.promise, 42);

	await Promise.reject(new Error('passed')).catch(passedRejected.reject);
	ava.is(passedRejected.status, 'rejected');
	await ava.throwsAsync(passedRejected.promise, {message : 'passed'});
});



test('Observable', (ava:ExecutionContext):void => {
	let changeCount:number = 0;

	const
		counter:Observable<number> = new Observable(42),
		counterSubscription:TypeDef_ObservableSubscription<number> = counter.subscribe(():void => {
			changeCount++;
		}),
		position:Observable<{x:number}> = new Observable({x : 13}),
		positionSubscription:TypeDef_ObservableSubscription<{x:number}> = position.subscribe(():void => {
			changeCount++;
		})
	;

	// setting the same value is no change, unless forced
	ava.is(counter.getValue(), 42);
	counter.setValue(42);
	ava.is(changeCount, 0);
	counter.setValue(42, true);
	counter.setValue(23);
	ava.is(changeCount, 2);
	ava.is(counter.getValue(), 23);

	// a new object is a change
	position.setValue({x : 42});
	ava.is(position.getValue().x, 42);
	ava.is(changeCount, 3);

	ava.throws(():void => {
		// @ts-expect-error: no function on purpose
		counter.subscribe(42);
	}, {message : /must be function/});

	// unsubscribed, changes run nothing
	counter.unsubscribe(counterSubscription);
	counter.setValue(1);
	counter.setValue(2);
	ava.is(changeCount, 3);

	// another observable's subscription unsubscribes nothing
	// @ts-expect-error: a subscription of another observable on purpose
	position.unsubscribe(counterSubscription);
	position.setValue({x : 1});
	ava.is(changeCount, 4);

	position.unsubscribe(positionSubscription);
	position.setValue({x : 2});
	ava.is(changeCount, 4);

	// compares with Object.is
	const
		changes:Array<[number|undefined, number|undefined]> = [],
		measurement:Observable<number> = new Observable(NaN)
	;

	measurement.subscribe((newValue?:number, oldValue?:number):void => {
		changes.push([newValue, oldValue]);
	});

	measurement.setValue(NaN);
	measurement.setValue(0);
	measurement.setValue(-0);
	measurement.setValue(-0);

	ava.deepEqual(changes, [[0, NaN], [-0, 0]]);

	// stops at a throwing subscription
	const
		calls:Array<string> = [],
		status:Observable<string> = new Observable('a'),
		throwing:TypeDef_ObservableSubscription<string> = ():void => {
			calls.push('throwing');
			throw new Error('subscription failed');
		}
	;

	status.subscribe(():void => { calls.push('first'); });
	status.subscribe(throwing);
	status.subscribe(throwing);
	status.subscribe(():void => { calls.push('last'); });

	ava.throws(():void => { status.setValue('b'); }, {message : 'subscription failed'});
	ava.deepEqual(calls, ['first', 'throwing']);
	ava.is(status.getValue(), 'b');
	ava.is(`${status}`, 'b');
});
