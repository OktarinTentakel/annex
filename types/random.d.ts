// generated from source/random.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Random
 */
/**
 * @namespace Random:randomNumber
 */
/**
 * Special form of Math.random, returning a value in a defined range,
 * where floor and ceiling are included in the range.
 *
 * By default, this method return an integer, but by setting "float" to true and
 * optionally providing a float precision you can also work with floating point numbers.
 *
 * @param {?Number} [floor=0] - the lower end of random range, can either be integer or float
 * @param {?Number} [ceiling=10] - the upper end of random range, can either be integer or float
 * @param {?Boolean} [float=false] - define if we are working with floating point numbers
 * @param {?Number} [precision=2] - if we are working with floats, what precision are we working with, considering floor, ceiling and result?
 * @throws error if ceiling is smaller than floor
 * @returns {Number} random integer or float between floor and ceiling
 *
 * @memberof Random:randomNumber
 * @alias randomNumber
 * @example
 * let randomInt = randomNumber(23, 42);
 * let randomFloat = randomNumber(23.5, 42.123, true, 3);
 */
export declare function randomNumber(floor?: number | null, ceiling?: number | null, float?: boolean | null, precision?: number | null): number;
/**
 * @namespace Random:randomUuid
 */
/**
 * Generate a RFC4122-compliant random UUID, as far as possible with JS.
 * Generation is heavily dependent on the quality of randomization, which in some JS-engines is weak using
 * Math.random. Therefore, we are using the specific crypto api if available and only fall back to random if necessary.
 * Additionally, we track used UUIDs to never return the same id twice per reload.
 *
 * For a detailed discussion, see: https://stackoverflow.com/a/2117523
 *
 * @param {?Boolean} [withDashes=true] - defines if UUID shall include dashes or not
 * @throws error if too many collisions happen and the random implementation seems to be broken
 * @returns {String} a "UUID"
 *
 * @memberof Random:randomUuid
 * @alias randomUuid
 * @example
 * const uuidWithDashes = randomUuid();
 * const uuidWithoutDashes = randomUuid(false);
 */
export declare function randomUuid(withDashes?: boolean | null): string;
/**
 * @namespace Random:randomUserCode
 */
/**
 * Generates a random code, to be presented to the user, being easily readable and concise.
 * Use this for things like, coupon codes, session IDs and everything, that might be transcribed by hand.
 *
 * The algorithm used is using time-based information in combination with a larger random number, so, there should not
 * be any collisions, but build in a fail-safe, if you persist this code to a database, to make absolutely sure, that
 * the code is unique.
 *
 * The used method here is formulated, to result in a short, concise highly readable code, while keeping the value
 * highly random and as collision-free as possible. The basis for this is a combination of a compressed ISO-datetime
 * string and a crypto-random-based combination of several random Uint8-values.
 *
 * Hint: if you need a general implementation to convert a value to a certain alphabet/base, have a look at
 * `Conversion:toBaseX`.
 *
 * @param {?String} [alphabet='ACDEFGHKLMNPQRSTUVWXYZ2345679'] - the character pool to use for code generation
 * @param {?String} [paddingCharacter='8'] - the character to use for value padding if generated code is too short
 * @param {?Number} [minLength=8] - the min length, the code has to have at least, will be padded if too short
 * @param {?Number} [maxLength=12] - the max length, the code can have at most, a code longer than this, will result in an error
 * @param {?Number} [randomValue=null] - random integer to include in the code's base value, should be ~6 digits, will automatically be generated if missing
 * @throws error if maxLength is smaller than minLength
 * @throws error if the generated code is longer than maxLength
 * @returns {String} the generated user code
 *
 * @memberof Random:randomUserCode
 * @alias randomUserCode
 * @see Conversion:toBaseX
 * @example
 * randomUserCode()
 * => 'GVK6RNQ8'
 * randomUserCode('0123456789ABCDEF', 10, 10, '=')
 * => 'A03CF25D7='
 */
export declare function randomUserCode(alphabet?: string | null, paddingCharacter?: string | null, minLength?: number | null, maxLength?: number | null, randomValue?: number | null): string;
//# sourceMappingURL=random.d.ts.map