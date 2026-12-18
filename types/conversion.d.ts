// generated from source/conversion.js by `make build`, edit the doc blocks there, never this file
/**
 * ~CONVERSION~
 *
 * Encoding numbers and strings in any base from 2 to 64, or in an alphabet of your own, and decoding them again:
 * binary, octal, hexadecimal, base 36, base64 and everything in between.
 *
 * @file
 **/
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
export declare function toBaseX(value: number | string, baseOrAlphabet?: (number | string | Array<string>) | null, useCharacterMap?: boolean | null, useChunks?: boolean | null, chunkSize?: number | null): string;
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
export declare function fromBaseX(value: number | string, baseOrAlphabet?: (number | string | Array<string>) | null, useCharacterMap?: boolean | null, useChunks?: boolean | null, valueIsNumber?: boolean | null): number | string;
//# sourceMappingURL=conversion.d.ts.map