/**
 * ~CONVERSION~
 *
 * Encoding numbers and strings in any base from 2 to 64, or in an alphabet of your own, and decoding them again:
 * binary, octal, hexadecimal, base 36, base64 and everything in between.
 *
 * @file
 **/



/**
 * @namespace Conversion
 **/

const MODULE_NAME = 'Conversion';



//###[ IMPORTS ]########################################################################################################

import {
	isArray,
	isInt,
	isSafeInt,
	isNaN,
	isNullish,
	isNumber,
	orDefault,
} from './basic.js';



//###[ DATA ]###########################################################################################################

const
	UPPER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
	LOWER_CHARS = 'abcdefghijklmnopqrstuvwxyz',
	NUMBERS = '0123456789',
	BASE_ALPHABETS = {
		'2' : NUMBERS.slice(0, 2),
		'8' : NUMBERS.slice(0, 8),
		'10' : NUMBERS,
		'16' : `${NUMBERS}${UPPER_CHARS.slice(0, 6)}`,
		'26' : UPPER_CHARS,
		'36' : `${NUMBERS}${UPPER_CHARS}`,
		'63' : `${NUMBERS}${UPPER_CHARS}${LOWER_CHARS}_`,
		'64' : `${UPPER_CHARS}${LOWER_CHARS}${NUMBERS}+/`,
	},
	BASE64_ALPHABET = BASE_ALPHABETS['64'],
	CONVERSION = {
		// the characters marking a number for fromBaseX ("{-3C3}"), so no alphabet may contain them, nor the sign "-"
		numberMarkers : ['{', '}'],
		// the base64 digit put in front of each converted chunk, so the chunk's leading zero digits ("A") survive
		// the way through a number, which has no leading zeros
		sentinelDigit : 'B',
		// at most 64^8 = 2^48 fits a safe integer, and the sentinel takes one of those digits
		maxChunkSize : 7,
		defaultChunkSize : 6,
		// String.fromCharCode takes the bytes as arguments, which overflow the stack in one call for long strings
		bytesPerCall : 0x8000,
	}
;



//###[ HELPERS ]########################################################################################################

/**
 * Turns a base or an alphabet into the alphabet's characters. A base takes the first characters of the smallest
 * standard alphabet that has enough of them; a custom alphabet is split into its characters (by code point, so
 * emoji count as one), duplicates dropped, and sorted like base64 as far as its characters are base64's, the others
 * after them, ascending.
 *
 * @param {string} methodName - the public function's name, for error messages
 * @param {*} baseOrAlphabet - a base from 2 to 64, an alphabet string, or an array of alphabet strings
 * @param {boolean} useChunks - true if one character is needed as the chunk separator
 * @returns {Array<string>} the alphabet's characters, in order of their digit values
 * @throws {Error} if the base or the alphabet is not usable
 * @private
 **/
function buildAlphabet(methodName, baseOrAlphabet, useChunks){
	const errorPrefix = `${MODULE_NAME}:${methodName}`;

	let alphabet;

	if( isInt(baseOrAlphabet) ){
		if( (baseOrAlphabet < 2) || (baseOrAlphabet > 64) ){
			throw new Error(`${errorPrefix} | base not usable, smaller than 2 or larger than 64`);
		}

		const standardBase = Object.keys(BASE_ALPHABETS).map(Number).find(base => base >= baseOrAlphabet);
		alphabet = Array.from(BASE_ALPHABETS[`${standardBase}`].slice(0, baseOrAlphabet));
	} else if( isNumber(baseOrAlphabet) ){
		throw new Error(`${errorPrefix} | base not usable, must be an integer`);
	} else {
		const characters = (isArray(baseOrAlphabet) ? baseOrAlphabet : [baseOrAlphabet])
			.flatMap(part => Array.from(`${part}`))
		;

		alphabet = Array.from(new Set(characters)).sort((character, otherCharacter) => {
			const
				index = BASE64_ALPHABET.indexOf(character),
				otherIndex = BASE64_ALPHABET.indexOf(otherCharacter)
			;

			if( (index < 0) && (otherIndex < 0) ) return (character < otherCharacter) ? -1 : 1;
			if( index < 0 ) return 1;
			if( otherIndex < 0 ) return -1;
			return index - otherIndex;
		});
	}

	if( (alphabet.length < 2) || (alphabet.length > 64) ){
		throw new Error(`${errorPrefix} | alphabet not usable, must have between two and 64 chars`);
	}

	if( useChunks && (alphabet.length < 3) ){
		throw new Error(`${errorPrefix} | alphabet not usable for chunks, less than 3 chars`);
	}

	// "{" and "}" mark a number, and "-" its sign, which a leading digit "-" would make ambiguous
	if( alphabet.some(character => CONVERSION.numberMarkers.includes(character) || (character === '-')) ){
		throw new Error(`${errorPrefix} | invalid alphabet, must not contain "{", "}" or "-"`);
	}

	return alphabet;
}



/**
 * Tells whether an alphabet is base64's, in which a string's base64 needs no further conversion.
 *
 * @param {Array<string>} alphabet - the alphabet's characters
 * @returns {boolean} true if the alphabet is base64's
 * @private
 **/
function isBase64Alphabet(alphabet){
	return alphabet.join('') === BASE64_ALPHABET;
}



/**
 * Counts the page prefixes a character map needs: an alphabet smaller than 64 characters cannot give every base64
 * digit a character of its own, so some characters of the alphabet become prefixes, multiplying the remaining ones.
 *
 * @param {number} base - the alphabet's length
 * @returns {number} the number of page prefixes needed
 * @private
 **/
function calculateNeededPages(base){
	const availablePages = Math.floor(base / 2);

	let
		neededPages = 0,
		charPoolSize = base,
		combinations = charPoolSize
	;

	while( combinations < 64 ){
		neededPages++;
		if( neededPages <= availablePages ){
			charPoolSize--;
		}
		combinations = (neededPages + 1) * charPoolSize;
	}

	return neededPages;
}



/**
 * Builds the page prefixes of a character map: none for the first page, then the alphabet's first characters, repeated
 * once more for each round through them.
 *
 * @param {Array<string>} alphabet - the alphabet's characters
 * @returns {Array<string>} the prefix of each page, the first one empty
 * @private
 **/
function buildPageMap(alphabet){
	const
		neededPages = calculateNeededPages(alphabet.length),
		availablePages = Math.floor(alphabet.length / 2),
		pageMap = ['']
	;

	for( let page = 1; page <= neededPages; page++ ){
		const remainder = page % availablePages;
		pageMap.push(
			alphabet[(remainder > 0) ? (remainder - 1) : (availablePages - 1)].repeat(Math.ceil(page / availablePages))
		);
	}

	return pageMap;
}



/**
 * Builds a character map: the token of the alphabet each base64 digit becomes, a page prefix plus a character.
 *
 * @param {Array<string>} pageMap - the page prefixes from buildPageMap
 * @param {Array<string>} alphabet - the alphabet's characters
 * @returns {Object<string, string>} the token for each base64 digit
 * @private
 **/
function buildCharMap(pageMap, alphabet){
	const
		neededPages = calculateNeededPages(alphabet.length),
		availablePages = Math.floor(alphabet.length / 2),
		pagedAlphabet = alphabet.slice(Math.min(neededPages, availablePages)),
		charMap = {}
	;

	Array.from(BASE64_ALPHABET).forEach((digit, index) => {
		charMap[digit] = `${pageMap[Math.floor(index / pagedAlphabet.length)]}${pagedAlphabet[index % pagedAlphabet.length]}`;
	});

	return charMap;
}



/**
 * Encodes a string as base64, from its UTF-8 bytes, so every Unicode character survives, without the padding.
 * Not interchangeable with btoa, which takes only Latin-1 characters.
 *
 * @param {string} value - the string to encode
 * @returns {string} the base64 of the string's UTF-8 bytes, without "=" padding
 * @private
 **/
function stringToBase64(value){
	const bytes = (new globalThis.TextEncoder()).encode(value);

	let binary = '';
	for( let start = 0; start < bytes.length; start += CONVERSION.bytesPerCall ){
		binary += String.fromCharCode(...bytes.subarray(start, start + CONVERSION.bytesPerCall));
	}

	return globalThis.btoa(binary).replaceAll('=', '');
}



/**
 * Decodes base64 from stringToBase64 to the string it holds, as UTF-8.
 *
 * @param {string} value - the base64 to decode, with or without padding
 * @param {string} methodName - the public function's name, for error messages
 * @returns {string} the decoded string
 * @throws {Error} if the value is no base64 or its bytes are no UTF-8
 * @private
 **/
function base64ToString(value, methodName){
	try {
		return (new globalThis.TextDecoder('utf-8', {fatal : true})).decode(
			Uint8Array.from(globalThis.atob(value), character => character.charCodeAt(0))
		);
	} catch( error ){
		throw new Error(`${MODULE_NAME}:${methodName} | cannot decode "${value}"`, {cause : error});
	}
}



/**
 * Writes a non-negative safe integer in an alphabet.
 *
 * @param {number} value - the integer to write
 * @param {Array<string>} alphabet - the alphabet's characters
 * @returns {string} the integer's digits in the alphabet
 * @private
 **/
function base10ToBaseX(value, alphabet){
	const base = alphabet.length;

	let
		digits = '',
		quotient = value
	;

	do {
		digits = `${alphabet[quotient % base]}${digits}`;
		quotient = Math.floor(quotient / base);
	} while( quotient > 0 );

	return digits;
}



/**
 * Reads digits in an alphabet as a non-negative integer.
 *
 * @param {string} digits - the digits to read
 * @param {Array<string>} alphabet - the alphabet's characters
 * @param {string} methodName - the public function's name, for error messages
 * @returns {number} the integer the digits stand for
 * @throws {Error} if a digit is not part of the alphabet or the value exceeds the safe integer range
 * @private
 **/
function baseXToBase10(digits, alphabet, methodName){
	const value = Array.from(digits).reduce((sum, digit) => {
		const digitValue = alphabet.indexOf(digit);

		if( digitValue < 0 ){
			throw new Error(`${MODULE_NAME}:${methodName} | "${digit}" is not part of the alphabet`);
		}

		return (sum * alphabet.length) + digitValue;
	}, 0);

	if( !isSafeInt(value) ){
		throw new Error(`${MODULE_NAME}:${methodName} | "${digits}" exceeds the safe integer range`);
	}

	return value;
}



/**
 * Writes base64 digits in the alphabet as one number, behind the sentinel digit, so leading zero digits survive and
 * even no digits at all give a number.
 *
 * @param {string} base64Digits - the digits to convert, at most maxChunkSize of them
 * @param {Array<string>} alphabet - the alphabet's characters
 * @param {string} methodName - the public function's name, for error messages
 * @returns {string} the converted chunk
 * @private
 **/
function encodeChunk(base64Digits, alphabet, methodName){
	return base10ToBaseX(
		baseXToBase10(`${CONVERSION.sentinelDigit}${base64Digits}`, Array.from(BASE64_ALPHABET), methodName),
		alphabet
	);
}



/**
 * Splits base64 digits into chunks and writes each in the alphabet, behind the sentinel digit.
 *
 * @param {string} base64Digits - the digits to convert
 * @param {Array<string>} alphabet - the alphabet's characters
 * @param {number} chunkSize - the number of base64 digits per chunk
 * @param {string} methodName - the public function's name, for error messages
 * @returns {Array<string>} the converted chunks, none for no digits
 * @private
 **/
function encodeChunks(base64Digits, alphabet, chunkSize, methodName){
	const chunks = [];

	for( let start = 0; start < base64Digits.length; start += chunkSize ){
		chunks.push(encodeChunk(base64Digits.slice(start, start + chunkSize), alphabet, methodName));
	}

	return chunks;
}



/**
 * Reads chunks written by encodeChunks back to base64 digits, removing the sentinel digit of each.
 *
 * @param {Array<string>} chunks - the converted chunks
 * @param {Array<string>} alphabet - the alphabet's characters
 * @param {string} methodName - the public function's name, for error messages
 * @returns {string} the base64 digits
 * @throws {Error} if a chunk contains characters outside the alphabet or carries no sentinel digit
 * @private
 **/
function decodeChunks(chunks, alphabet, methodName){
	return chunks.map(chunk => {
		const digits = base10ToBaseX(baseXToBase10(chunk, alphabet, methodName), Array.from(BASE64_ALPHABET));

		if( !digits.startsWith(CONVERSION.sentinelDigit) || (chunk === '') ){
			throw new Error(`${MODULE_NAME}:${methodName} | "${chunk}" is no chunk written by toBaseX`);
		}

		return digits.slice(CONVERSION.sentinelDigit.length);
	}).join('');
}



//###[ EXPORTS ]########################################################################################################

/**
 * @namespace Conversion:toBaseX
 **/

/**
 * Encodes a number or a string in a base from 2 to 64, or in an alphabet of your own: binary, octal, hexadecimal,
 * base 36, base64 and everything in between. fromBaseX decodes the result with the same settings.
 *
 * The result is a string without prefix: 5 in base 2 is "101", 255 in base 16 is "FF". Standard alphabets have lower
 * case letters only from base 37 on. Integers within the safe range count as numbers, negative ones get a leading
 * "-"; every other value, a float included, is encoded as its string, Unicode included.
 *
 * Three ways to encode, for different values:
 *
 * - **Numerical** (the default): the value as one number in the target base, the way 5 is "101" in binary. Only
 *   this way gives the results you know from other tools, but it is limited to safe integers: strings of up to
 *   about five characters. A string in base 64 is the exception, since its base64 is already the result: any length.
 * - **Chunks** (`useChunks`): the value's base64 in chunks of `chunkSize` digits, each converted numerically and
 *   separated by the alphabet's first character, which then is no digit. Any length, from base 3 on.
 * - **Character map** (`useCharacterMap`): each base64 digit replaced by a character of the alphabet, or by a short
 *   sequence of them where the alphabet has fewer than 64 characters. Any length and any base, but the longest
 *   results. Takes precedence over chunks.
 *
 * The base64 here is that of the value's UTF-8 bytes, so neither the results nor the base64 inside are
 * interchangeable with btoa and atob, which take only Latin-1 characters.
 *
 * A base takes the first characters of the smallest standard alphabet having enough: "01" for 2, "0-9A-F" for 16,
 * "A-Za-z0-9+/" for 64. A custom alphabet, as a string or an array of strings, is sorted like base64 as far as its
 * characters are base64's, the others after them, ascending, so the same characters always give the same alphabet.
 * "{" and "}" are not allowed, since fromBaseX reads them as a number's marks.
 *
 * Every result is decoded once before it is returned, so a value that cannot be restored throws instead of being
 * lost. To generate codes for people to type, see Random:randomUserCode.
 *
 * @param {number|string} value - the value to encode
 * @param {?(number|string|Array<string>)} [baseOrAlphabet=64] - the base, an integer from 2 to 64 (3 with chunks), or
 *   the alphabet's characters, 2 to 64 of them (3 with chunks), without "{", "}" and "-", which mark numbers
 * @param {?boolean} [useCharacterMap=false] - true to encode with a character map instead of numerically
 * @param {?boolean} [useChunks=false] - true to encode numerically in chunks, separated by the alphabet's first
 *   character
 * @param {?number} [chunkSize=6] - the number of base64 digits per chunk, from 1 to 7
 * @returns {string} the encoded value
 * @throws {Error} if the base or the alphabet is not usable
 * @throws {Error} if the chunk size is no integer from 1 to 7
 * @throws {Error} if a number is an integer outside the safe range
 * @throws {Error} if a value is too long for numerical encoding
 * @throws {Error} if the result does not decode to the value again
 *
 * @memberof Conversion:toBaseX
 * @alias toBaseX
 * @see fromBaseX
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/btoa#unicode_strings
 * @see Random:randomUserCode
 * @example
 * toBaseX(5, 2)
 * //=> '101'
 *
 * toBaseX(-666, 13)
 * //=> '-3C3'
 *
 * toBaseX(42, 'abcdefghij')
 * //=> 'ec'
 *
 * toBaseX('Grüße')
 * //=> 'R3LDvMOfZQ'
 *
 * toBaseX('äす', 36)
 * //=> '2R0IRAWKK'
 *
 * toBaseX('an order of 42 items', 36, false, true)
 * //=> '2HMDGTTT028Z1LKFG02JNR8JZM028DBIX7X09QI1'
 *
 * toBaseX('an order of 42 items', 16, true)
 * //=> '1715461F1A45E281816D1F1A3F171F078D1F19160B291A1606'
 *
 * toBaseX('an order of 42 items', 36)
 * //=> throws Error('Conversion:toBaseX | value too long for numerical encoding, use chunks or the character map')
 **/
export function toBaseX(value, baseOrAlphabet=64, useCharacterMap=false, useChunks=false, chunkSize=6){
	const __methodName__ = 'toBaseX';

	baseOrAlphabet = orDefault(baseOrAlphabet, 64);
	useCharacterMap = orDefault(useCharacterMap, false, 'bool');
	useChunks = orDefault(useChunks, false, 'bool') && !useCharacterMap;
	chunkSize = isNullish(chunkSize) ? CONVERSION.defaultChunkSize : chunkSize;

	if( !isInt(chunkSize) || (chunkSize < 1) || (chunkSize > CONVERSION.maxChunkSize) ){
		throw new Error(`${MODULE_NAME}:${__methodName__} | chunkSize must be an integer from 1 to ${CONVERSION.maxChunkSize}`);
	}

	if( isInt(value) && !isSafeInt(value) ){
		throw new Error(`${MODULE_NAME}:${__methodName__} | ${value} is outside the safe integer range, pass it as a string`);
	}

	const
		alphabet = buildAlphabet(__methodName__, baseOrAlphabet, useChunks),
		valueIsNumber = isSafeInt(value) && !useCharacterMap,
		sign = (valueIsNumber && (value < 0)) ? '-' : ''
	;

	let encodedValue;

	if( useCharacterMap ){
		const base64Value = stringToBase64(`${value}`);

		if( isBase64Alphabet(alphabet) ){
			encodedValue = base64Value;
		} else {
			const charMap = buildCharMap(buildPageMap(alphabet), alphabet);
			encodedValue = Array.from(base64Value).map(digit => charMap[digit]).join('');
		}
	} else if( useChunks ){
		const base64Digits = valueIsNumber
			? base10ToBaseX(Math.abs(value), Array.from(BASE64_ALPHABET))
			: stringToBase64(`${value}`)
		;

		encodedValue = `${sign}${encodeChunks(base64Digits, alphabet.slice(1), chunkSize, __methodName__).join(alphabet[0])}`;
	} else if( valueIsNumber ){
		encodedValue = `${sign}${base10ToBaseX(Math.abs(value), alphabet)}`;
	} else if( isBase64Alphabet(alphabet) ){
		encodedValue = stringToBase64(`${value}`);
	} else {
		const base64Digits = stringToBase64(`${value}`);

		if( base64Digits.length > CONVERSION.maxChunkSize ){
			throw new Error(
				`${MODULE_NAME}:${__methodName__} | value too long for numerical encoding, use chunks or the character map`
			);
		}

		encodedValue = encodeChunk(base64Digits, alphabet, __methodName__);
	}

	const decodedValue = fromBaseX(encodedValue, baseOrAlphabet, useCharacterMap, useChunks, valueIsNumber);
	if( `${decodedValue}` !== `${value}` ){
		throw new Error(
			`${MODULE_NAME}:${__methodName__} | encoded value "${encodedValue}" decodes to "${decodedValue}", `
			+`not to "${value}"; values too large or too long for the chosen way of encoding are refused before `
			+`encoding, so this is a bug in annex, please report it with the value and the settings`
		);
	}

	return encodedValue;
}



/**
 * @namespace Conversion:fromBaseX
 **/

/**
 * Decodes a value encoded by toBaseX, given the same base or alphabet and the same way of encoding.
 *
 * Whether the value is a number cannot be read from the encoded value itself, since "101" may be 5 in binary or a
 * string's encoding. A number comes back as a number if you set `valueIsNumber`, if you pass the encoded value as a
 * number (101), or if you mark it with braces ("{101}", "{-3C3}"); otherwise the result is a string. Values encoded
 * with the character map always decode to strings, unless `valueIsNumber` is set.
 *
 * Base and alphabet work as in toBaseX, which explains the ways of encoding.
 *
 * @param {number|string} value - the value to decode, a number may be marked with braces
 * @param {?(number|string|Array<string>)} [baseOrAlphabet=64] - the base, an integer from 2 to 64 (3 with chunks), or
 *   the alphabet's characters, 2 to 64 of them (3 with chunks), without "{", "}" and "-", which mark numbers
 * @param {?boolean} [useCharacterMap=false] - true if the value was encoded with a character map
 * @param {?boolean} [useChunks=false] - true if the value was encoded in chunks
 * @param {?boolean} [valueIsNumber=false] - true to decode the value as a number
 * @returns {number|string} the decoded value, a number if it was marked as one
 * @throws {Error} if the base or the alphabet is not usable
 * @throws {Error} if the value contains characters outside the alphabet
 * @throws {Error} if the value is no valid encoding in that alphabet and way of encoding
 *
 * @memberof Conversion:fromBaseX
 * @alias fromBaseX
 * @see toBaseX
 * @example
 * fromBaseX('101', 2, false, false, true)
 * //=> 5
 *
 * fromBaseX('{-3C3}', 13)
 * //=> -666
 *
 * fromBaseX('{ec}', 'abcdefghij')
 * //=> 42
 *
 * fromBaseX('R3LDvMOfZQ')
 * //=> 'Grüße'
 *
 * fromBaseX('2R0IRAWKK', 36)
 * //=> 'äす'
 *
 * fromBaseX('2HMDGTTT028Z1LKFG02JNR8JZM028DBIX7X09QI1', 36, false, true)
 * //=> 'an order of 42 items'
 *
 * fromBaseX('1715461F1A45E281816D1F1A3F171F078D1F19160B291A1606', 16, true)
 * //=> 'an order of 42 items'
 *
 * fromBaseX('{XYZ}', 16)
 * //=> throws Error('Conversion:fromBaseX | "X" is not part of the alphabet')
 **/
export function fromBaseX(value, baseOrAlphabet=64, useCharacterMap=false, useChunks=false, valueIsNumber=false){
	const __methodName__ = 'fromBaseX';

	let encodedValue = `${value}`;

	const isMarkedAsNumber = encodedValue.startsWith('{') && encodedValue.endsWith('}');

	baseOrAlphabet = orDefault(baseOrAlphabet, 64);
	useCharacterMap = orDefault(useCharacterMap, false, 'bool');
	useChunks = orDefault(useChunks, false, 'bool') && !useCharacterMap;
	valueIsNumber = orDefault(valueIsNumber, false, 'bool') || isInt(value) || isMarkedAsNumber;

	if( isMarkedAsNumber ){
		encodedValue = encodedValue.slice(1, -1);
	}

	const alphabet = buildAlphabet(__methodName__, baseOrAlphabet, useChunks);

	if( useCharacterMap ){
		let base64Value = encodedValue;

		if( !isBase64Alphabet(alphabet) ){
			const
				charMap = buildCharMap(buildPageMap(alphabet), alphabet),
				digitsByToken = Object.fromEntries(Object.entries(charMap).map(([digit, token]) => [token, digit])),
				// the longest tokens first, since a shorter one may be the start of a longer one
				tokens = Object.keys(digitsByToken).sort((token, otherToken) => otherToken.length - token.length)
			;

			base64Value = '';
			while( encodedValue !== '' ){
				const token = tokens.find(token => encodedValue.startsWith(token));

				if( isNullish(token) ){
					throw new Error(
						`${MODULE_NAME}:${__methodName__} | unknown token at start of "${encodedValue}", likely due to non-matching alphabet`
					);
				}

				base64Value += digitsByToken[token];
				encodedValue = encodedValue.slice(token.length);
			}
		}

		const decodedValue = base64ToString(base64Value, __methodName__);

		if( valueIsNumber ){
			const number = Number(decodedValue);

			if( (decodedValue.trim() === '') || isNaN(number) ){
				throw new Error(`${MODULE_NAME}:${__methodName__} | "${decodedValue}" is no number`);
			}

			return number;
		}

		return decodedValue;
	}

	const isNegative = valueIsNumber && encodedValue.startsWith('-');
	if( isNegative ){
		encodedValue = encodedValue.slice(1);
	}

	if( useChunks ){
		const
			chunks = (encodedValue === '') ? [] : encodedValue.split(alphabet[0]),
			base64Digits = decodeChunks(chunks, alphabet.slice(1), __methodName__)
		;

		if( valueIsNumber ){
			const number = baseXToBase10(base64Digits, Array.from(BASE64_ALPHABET), __methodName__);
			return isNegative ? -number : number;
		}

		return base64ToString(base64Digits, __methodName__);
	}

	if( valueIsNumber ){
		if( encodedValue === '' ){
			throw new Error(`${MODULE_NAME}:${__methodName__} | no digits to decode`);
		}

		const number = baseXToBase10(encodedValue, alphabet, __methodName__);
		return isNegative ? -number : number;
	}

	if( isBase64Alphabet(alphabet) ) return base64ToString(encodedValue, __methodName__);

	return base64ToString(decodeChunks([encodedValue], alphabet, __methodName__), __methodName__);
}
