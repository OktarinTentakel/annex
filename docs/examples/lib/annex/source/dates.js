/**
 * ~DATES~
 *
 * Dates formatted for people, and SaneDate, a date that refuses to roll over silently: it reads and writes ISO
 * strings, works in local time or UTC, moves by calendar units and throws instead of guessing.
 *
 * @file
 **/



/**
 * @namespace Dates
 **/

const MODULE_NAME = 'Dates';



//###[ IMPORTS ]########################################################################################################

import {
	assert,
	hasValue,
	isDate,
	isFunction,
	isInt,
	isNaN,
	isNumber,
	isObject,
	isPlainObject,
	isString,
	orDefault,
} from './basic.js';
import {pad} from './strings.js';



//###[ DATA ]###########################################################################################################

const
	// the parts of a SaneDate in order of size, with their range and the Date methods reading and writing them
	DATE_PARTS = {
		year : {min : 0, max : 9999, local : 'FullYear', utc : 'UTCFullYear'},
		month : {min : 1, max : 12, local : 'Month', utc : 'UTCMonth'},
		date : {min : 1, max : 31, local : 'Date', utc : 'UTCDate'},
		hours : {min : 0, max : 23, local : 'Hours', utc : 'UTCHours'},
		minutes : {min : 0, max : 59, local : 'Minutes', utc : 'UTCMinutes'},
		seconds : {min : 0, max : 59, local : 'Seconds', utc : 'UTCSeconds'},
		milliseconds : {min : 0, max : 999, local : 'Milliseconds', utc : 'UTCMilliseconds'},
	},
	// the units SaneDate moves by, in the order a move applies them; the calendar ones keep the time of day
	MOVE_UNITS = {
		years : {isCalendarUnit : true},
		months : {isCalendarUnit : true},
		days : {isCalendarUnit : true},
		hours : {ms : 60 * 60 * 1000},
		minutes : {ms : 60 * 1000},
		seconds : {ms : 1000},
		milliseconds : {ms : 1},
	},
	// the units getDelta splits a time span into, largest first
	DELTA_UNITS = {
		days : 24 * 60 * 60 * 1000,
		hours : 60 * 60 * 1000,
		minutes : 60 * 1000,
		seconds : 1000,
		milliseconds : 1,
	},
	FORMAT_STYLES = ['full', 'long', 'medium', 'short'],
	FORMAT_TYPES = ['datetime', 'date', 'time'],
	// in the order of Date#getDay
	WEEK_DAY_NAMES = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
	// a custom format's tokens, longest first, so "YYYY" is never read as two "YY"; text in brackets stays literal
	FORMAT_TOKEN_REX = /\[([^\]]*)\]|YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|ZZ|Z|A|a/g,
	// forgiving ISO: "2016-04-07T13:37:00.123+02:00", "2016-4-7 13:37", "1-2-3 4:5:6.7", "1999T23-2"
	ISO_STRING_REX = new RegExp(
		'^\\s*(\\d{1,4})(?:-(\\d{1,2})(?:-(\\d{1,2}))?)?'
		+ '(?:[T\\s](\\d{1,2})(?::(\\d{1,2})(?::(\\d{1,2})(?:[.,](\\d+))?)?)?\\s*(Z|[+-]\\d{1,2}(?::?\\d{2})?)?)?\\s*$',
		'i'
	)
;



//###[ HELPERS ]########################################################################################################

/**
 * Returns the start of error messages of SaneDate's members.
 *
 * @param {string} methodName - the member's name
 * @returns {string} the prefix, such as "Dates:SaneDate.move"
 * @private
 **/
function saneDateErrorPrefix(methodName){
	return `${MODULE_NAME}:SaneDate.${methodName}`;
}



/**
 * Returns a Date's local offset from UTC in minutes, signed as ISO strings write it: positive east of UTC, so
 * +09:30 is 570. Date's own getTimezoneOffset counts the other way round (UTC minus local time, -570).
 *
 * @param {Date} date - the date, whose moment decides between standard and daylight saving time
 * @returns {number} the offset in minutes, positive east of UTC
 * @private
 **/
function getOffsetMinutes(date){
	return -date.getTimezoneOffset();
}



/**
 * Formats an offset from UTC in minutes as `+HH:mm`, or `+HHmm` without the colon.
 *
 * @param {number} offsetMinutes - the offset, positive east of UTC
 * @param {boolean} withColon - true for `+HH:mm`
 * @returns {string} the formatted offset
 * @private
 **/
function formatOffset(offsetMinutes, withColon){
	// historical local mean times have offsets in seconds, which ISO strings cannot write
	const absoluteMinutes = Math.round(Math.abs(offsetMinutes));

	return `${(offsetMinutes < 0) ? '-' : '+'}${pad(Math.floor(absoluteMinutes / 60), '0', 2)}${
		withColon ? ':' : ''
	}${pad(absoluteMinutes % 60, '0', 2)}`;
}



/**
 * Reads the parts of a Date in local time or UTC.
 *
 * @param {Date} date - the date to read
 * @param {boolean} utc - true to read UTC parts
 * @returns {Object<string, number>} year, month (1 to 12), date, hours, minutes, seconds and milliseconds
 * @private
 **/
function getDateParts(date, utc){
	return Object.fromEntries(Object.entries(DATE_PARTS).map(([part, definition]) => {
		const value = date[`get${utc ? definition.utc : definition.local}`]();

		return [part, (part === 'month') ? value + 1 : value];
	}));
}



/**
 * Reads the parts of a Date in a time zone, with that zone's offset from UTC at that moment.
 *
 * @param {Date} date - the date to read
 * @param {?string} timeZone - an IANA time zone such as "Europe/Berlin", "UTC", or null for local time
 * @returns {Object<string, number>} the parts as getDateParts returns them, plus offsetMinutes, positive east of UTC
 * @throws {RangeError} if the time zone is unknown
 * @private
 **/
function getZonedDateParts(date, timeZone){
	if( !hasValue(timeZone) ) return {...getDateParts(date, false), offsetMinutes : getOffsetMinutes(date)};
	if( timeZone.toUpperCase() === 'UTC' ) return {...getDateParts(date, true), offsetMinutes : 0};

	const zonedParts = Object.fromEntries(
		new Intl.DateTimeFormat('en-US', {
			timeZone,
			hourCycle : 'h23',
			era : 'short',
			year : 'numeric',
			month : 'numeric',
			day : 'numeric',
			hour : 'numeric',
			minute : 'numeric',
			second : 'numeric',
		})
			.formatToParts(date)
			.filter(part => part.type !== 'literal')
			.map(part => [part.type, (part.type === 'era') ? part.value : parseInt(part.value, 10)])
	);

	const parts = {
		// the Gregorian calendar has no year 0: Intl writes it as 1 BC, ISO years count it as 0
		year : (zonedParts.era === 'BC') ? (1 - zonedParts.year) : zonedParts.year,
		month : zonedParts.month,
		date : zonedParts.day,
		hours : zonedParts.hour,
		minutes : zonedParts.minute,
		seconds : zonedParts.second,
		milliseconds : date.getUTCMilliseconds(),
	};

	// the zone's wall clock read as if it were UTC, minus the actual moment, is the zone's offset
	const wallClockAsUtc = createDateFromParts(parts, true) ?? date;

	return {...parts, offsetMinutes : Math.round((wallClockAsUtc.getTime() - date.getTime()) / 60000)};
}



/**
 * Creates a Date from all its parts at once, in local time or UTC. Returns null if the parts do not describe an
 * existing moment exactly: February 30, or a local time skipped by a change to daylight saving time.
 *
 * @param {Object<string, number>} parts - year, month (1 to 12), date, hours, minutes, seconds and milliseconds
 * @param {boolean} utc - true to read the parts as UTC
 * @param {?number} [preferredOffsetMinutes=null] - for a local time that exists twice, the offset of the one to
 *   take, such as the one a changed date had before; without it, or if neither has it, the first
 * @returns {?Date} the date, null if the parts do not fit
 * @private
 **/
function createDateFromParts(parts, utc, preferredOffsetMinutes=null){
	const
		date = new Date(0),
		prefix = utc ? 'setUTC' : 'set',
		fHasParts = candidate => {
			const candidateParts = getDateParts(candidate, utc);
			return Object.keys(DATE_PARTS).every(part => candidateParts[part] === parts[part]);
		}
	;

	// all at once, so no intermediate day rolls over, such as January 31 on the way to February 15
	date[`${prefix}FullYear`](parts.year, parts.month - 1, parts.date);
	date[`${prefix}Hours`](parts.hours, parts.minutes, parts.seconds, parts.milliseconds);

	if( !fHasParts(date) ) return null;

	// a local time repeated by the change back from daylight saving time exists twice, and Date picks the first;
	// the same wall clock at the preferred offset is the other one, if it exists
	const offsetMinutes = getOffsetMinutes(date);
	if( !utc && hasValue(preferredOffsetMinutes) && (offsetMinutes !== preferredOffsetMinutes) ){
		const otherDate = new Date(date.getTime() + ((offsetMinutes - preferredOffsetMinutes) * 60000));

		if( fHasParts(otherDate) && (getOffsetMinutes(otherDate) === preferredOffsetMinutes) ) return otherDate;
	}

	return date;
}



/**
 * Returns the number of days of a month.
 *
 * @param {number} year - the year
 * @param {number} month - the month, 1 to 12
 * @returns {number} the number of days
 * @private
 **/
function getDaysInMonth(year, month){
	const date = new Date(0);

	// day 0 of the next month is the last day of this one
	date.setUTCFullYear(year, month, 0);

	return date.getUTCDate();
}



/**
 * Parses an ISO string, written forgivingly: parts may lack leading zeros, the time may follow a space instead of
 * "T", everything after the year is optional, fractions of a second may have any number of digits.
 *
 * @param {string} isoString - the string to parse
 * @param {string} methodName - the public member's name, for error messages
 * @returns {Date} the date; local time without an offset, the given moment with "Z" or an offset
 * @throws {Error} if the string is no ISO string or names no existing moment
 * @private
 **/
function parseIsoString(isoString, methodName){
	const
		errorMessage = `${saneDateErrorPrefix(methodName)} | "${isoString}" is no usable ISO string`,
		match = ISO_STRING_REX.exec(isoString)
	;

	assert(hasValue(match), errorMessage);

	const
		[, year, month, date, hours, minutes, seconds, fraction, offset] = match,
		parts = {
			year : parseInt(year, 10),
			month : parseInt(month ?? '1', 10),
			date : parseInt(date ?? '1', 10),
			hours : parseInt(hours ?? '0', 10),
			minutes : parseInt(minutes ?? '0', 10),
			seconds : parseInt(seconds ?? '0', 10),
			milliseconds : parseInt(`${fraction ?? '0'}00`.slice(0, 3), 10),
		}
	;

	let parsedDate;
	if( !hasValue(offset) ){
		parsedDate = createDateFromParts(parts, false);
	} else {
		parsedDate = createDateFromParts(parts, true);

		if( hasValue(parsedDate) && (offset.toUpperCase() !== 'Z') ){
			const
				[, sign, offsetHours, offsetMinutes] = /^([+-])(\d{1,2}):?(\d{2})?$/.exec(offset),
				totalMinutes = (parseInt(offsetHours, 10) * 60) + parseInt(offsetMinutes ?? '0', 10)
			;

			// "+02:00" means two hours ahead of UTC, so UTC is two hours earlier than the written time
			parsedDate = new Date(parsedDate.getTime() - ((sign === '-') ? -totalMinutes : totalMinutes) * 60000);
		}
	}

	assert(hasValue(parsedDate), errorMessage);

	return parsedDate;
}



/**
 * Reads an ISO string from a date-like object.
 *
 * @param {*} value - the object
 * @returns {?string} the ISO string, null if the object has no method for one
 * @private
 **/
function getIsoStringOfDateLike(value){
	if( !isObject(value) ) return null;

	for( const methodName of ['toISOString', 'toIsoString', 'getISOString', 'getIsoString'] ){
		if( isFunction(value[methodName]) ) return `${value[methodName]()}`;
	}

	return null;
}



/**
 * Turns the arguments of move, forward and backward into a dictionary of whole amounts by unit.
 *
 * @param {*} unitOrOffsets - a unit name or a dictionary of amounts by unit
 * @param {*} amount - the amount, for a unit name
 * @param {string} methodName - the public member's name, for error messages
 * @returns {Object<string, number>} the amounts by unit
 * @throws {Error} if a unit is unknown or an amount is no integer
 * @private
 **/
function normalizeMoveOffsets(unitOrOffsets, amount, methodName){
	const offsets = isPlainObject(unitOrOffsets)
		? {...unitOrOffsets}
		: {[`${unitOrOffsets}`] : orDefault(amount, 0)}
	;

	Object.entries(offsets).forEach(([unit, unitAmount]) => {
		assert(
			Object.hasOwn(MOVE_UNITS, unit),
			`${saneDateErrorPrefix(methodName)} | unit must be one of ${Object.keys(MOVE_UNITS).join(', ')}, is "${unit}"`
		);
		offsets[unit] = orDefault(unitAmount, 0);
		assert(isInt(offsets[unit]), `${saneDateErrorPrefix(methodName)} | amount of ${unit} must be an integer`);
	});

	return offsets;
}



//###[ EXPORTS ]########################################################################################################

/**
 * Options for `Intl.DateTimeFormat`, as `format` passes them on.
 *
 * @typedef {Intl.DateTimeFormatOptions} TypeDef_DateTimeFormatOptions
 *
 * @memberof Dates
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#options
 **/



/**
 * @namespace Dates:format
 **/

/**
 * Formats a date for people: in a localized preset style, or in a format of your own made of tokens.
 *
 * **Preset styles** ("full", "long", "medium", "short") use `Intl.DateTimeFormat` with that `dateStyle`, and
 * `timeStyle` for the time, as "type" asks. "none" or no definition uses only the given options. The locale may be a
 * list of fallbacks; "en-US" is always the last one.
 *
 * **A format of your own** is any other string. These tokens are replaced, everything else stays, and text in
 * square brackets is kept as it is, without the brackets:
 *
 * - `YYYY` 2018, `YY` 18: the year in at least four digits, with a minus before year 0 (-0001), and its last two
 *   digits, without a minus; a SaneDate in year 0 can fall into year -1 in a zone west of UTC
 * - `M` 1–12, `MM` 01–12: the month
 * - `D` 1–31, `DD` 01–31: the day of the month
 * - `H` 0–23, `HH` 00–23: the hour
 * - `h` 1–12, `hh` 01–12: the hour on a 12-hour clock
 * - `m` 0–59, `mm` 00–59: the minute
 * - `s` 0–59, `ss` 00–59: the second
 * - `SSS` 000–999: the millisecond
 * - `Z` +05:00, `ZZ` +0500: the offset from UTC
 * - `A` AM/PM, `a` am/pm
 *
 * So `'YYYY-MM-DDTHH:mm:ss.SSSZ'` is an ISO string with offset for the years 0 to 9999, which SaneDate and Date read.
 * Offsets with seconds, as local mean times before standard time zones have, are written to the minute. Such a
 * format is not localized; of the options, only `timeZone` applies, local time without one.
 *
 * @param {Date} date - the date to format
 * @param {?("full"|"long"|"medium"|"short"|"none"|string)} [definition='long'] - a preset style, "none" or null for
 *   the options alone, or a format of your own
 * @param {?(string|Array<string>)} [locale='en-US'] - the locale for preset styles, or a list of fallbacks
 * @param {?("datetime"|"date"|"time")} [type='datetime'] - which parts a preset style shows
 * @param {?TypeDef_DateTimeFormatOptions} [options=null] - options for `Intl.DateTimeFormat`, applied after the
 *   preset style, so they win; `timeZone` also applies to a format of your own
 * @returns {string} the formatted date
 * @throws {Error} if date is no valid Date
 * @throws {Error} if type is none of "datetime", "date" and "time"
 * @throws {RangeError} if a locale is malformed, or the time zone or another option unknown to the browser
 *
 * @memberof Dates:format
 * @alias format
 * @see SaneDate#format
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
 * @example
 * const launch = new Date('2016-02-28T18:35:06.700Z');
 *
 * format(launch, 'long', 'de-DE', 'datetime', {timeZone : 'UTC'});
 * //=> '28. Februar 2016 um 18:35:06 UTC'
 *
 * format(launch, 'medium', 'en-GB', 'date', {timeZone : 'UTC'});
 * //=> '28 Feb 2016'
 *
 * format(launch, 'YYYY-MM-DDTHH:mm:ss.SSSZ', null, null, {timeZone : 'Europe/Berlin'});
 * //=> '2016-02-28T19:35:06.700+01:00'
 *
 * format(launch, 'D.M.YYYY [at] h:mm a', null, null, {timeZone : 'UTC'});
 * //=> '28.2.2016 at 6:35 pm'
 **/
export function format(date, definition='long', locale='en-US', type='datetime', options=null){
	const __methodName__ = 'format';

	type = orDefault(type, 'datetime', 'str');
	options = orDefault(options, {});

	assert(
		isDate(date) && !isNaN(date.getTime()),
		`${MODULE_NAME}:${__methodName__} | date is no valid Date`
	);
	assert(
		FORMAT_TYPES.includes(type),
		`${MODULE_NAME}:${__methodName__} | type must be one of ${FORMAT_TYPES.join(', ')}`
	);

	if( hasValue(definition) && (definition !== 'none') && !FORMAT_STYLES.includes(definition) ){
		const
			parts = getZonedDateParts(date, options.timeZone ?? null),
			hours12 = ((parts.hours + 11) % 12) + 1,
			// a Date may lie before year 0 in the format's time zone, written with a leading minus: "-0001"
			yearDigits = pad(Math.abs(parts.year), '0', 4),
			tokenValues = {
				YYYY : `${(parts.year < 0) ? '-' : ''}${yearDigits}`,
				YY : yearDigits.slice(-2),
				MM : pad(parts.month, '0', 2),
				M : `${parts.month}`,
				DD : pad(parts.date, '0', 2),
				D : `${parts.date}`,
				HH : pad(parts.hours, '0', 2),
				H : `${parts.hours}`,
				hh : pad(hours12, '0', 2),
				h : `${hours12}`,
				mm : pad(parts.minutes, '0', 2),
				m : `${parts.minutes}`,
				ss : pad(parts.seconds, '0', 2),
				s : `${parts.seconds}`,
				SSS : pad(parts.milliseconds, '0', 3),
				ZZ : formatOffset(parts.offsetMinutes, false),
				Z : formatOffset(parts.offsetMinutes, true),
				A : (parts.hours >= 12) ? 'PM' : 'AM',
				a : (parts.hours >= 12) ? 'pm' : 'am',
			}
		;

		return `${definition}`.replace(FORMAT_TOKEN_REX, (token, literal) => literal ?? tokenValues[token]);
	}

	const formatterOptions = {};
	if( FORMAT_STYLES.includes(definition) ){
		if( type !== 'time' ){
			formatterOptions.dateStyle = definition;
		}
		if( type !== 'date' ){
			formatterOptions.timeStyle = definition;
		}
	}

	const locales = [].concat(orDefault(locale, 'en-US'));
	if( !locales.includes('en-US') ){
		locales.push('en-US');
	}

	return new Intl.DateTimeFormat(locales, {...formatterOptions, ...options}).format(date);
}



/**
 * Returns the ISO string of a date-like object.
 *
 * @callback TypeDef_DateLikeIsoStringGetter
 * @returns {string} the ISO string
 *
 * @memberof Dates
 **/

/**
 * Any object that can tell its moment as an ISO string, through one of these methods, as SaneDate accepts it.
 *
 * @typedef {Object} TypeDef_DateLike
 *
 * @property {TypeDef_DateLikeIsoStringGetter} [toISOString] - returns the ISO string, as Date's does
 * @property {TypeDef_DateLikeIsoStringGetter} [toIsoString] - returns the ISO string
 * @property {TypeDef_DateLikeIsoStringGetter} [getISOString] - returns the ISO string
 * @property {TypeDef_DateLikeIsoStringGetter} [getIsoString] - returns the ISO string, as SaneDate's does
 *
 * @memberof Dates
 **/

/**
 * Amounts to move a SaneDate by, per unit; negative amounts move back. Units are applied from years down to
 * milliseconds.
 *
 * @typedef {Object} TypeDef_TimeOffset
 *
 * @property {?number} [years=null] - whole years
 * @property {?number} [months=null] - whole months
 * @property {?number} [days=null] - whole days
 * @property {?number} [hours=null] - whole hours
 * @property {?number} [minutes=null] - whole minutes
 * @property {?number} [seconds=null] - whole seconds
 * @property {?number} [milliseconds=null] - whole milliseconds
 *
 * @memberof Dates
 **/

/**
 * A time span split into units, as `SaneDate#getDelta` returns it: from its largest unit down to milliseconds, all
 * of them whole numbers; the units above the largest one are missing.
 *
 * @typedef {Object} TypeDef_TimeDelta
 *
 * @property {number} [days] - whole days of 24 hours
 * @property {number} [hours] - whole hours
 * @property {number} [minutes] - whole minutes
 * @property {number} [seconds] - whole seconds
 * @property {number} [milliseconds] - milliseconds
 *
 * @memberof Dates
 **/

/**
 * A unit SaneDate moves by.
 *
 * @typedef {"years"|"months"|"days"|"hours"|"minutes"|"seconds"|"milliseconds"} TypeDef_TimeUnit
 *
 * @memberof Dates
 **/

/**
 * A day of the week, in English and lower case.
 *
 * @typedef {"monday"|"tuesday"|"wednesday"|"thursday"|"friday"|"saturday"|"sunday"} TypeDef_WeekDayName
 *
 * @memberof Dates
 **/



/**
 * @namespace Dates:SaneDate
 **/

/**
 * A date that does what it says, or throws: a wrapper around a JavaScript Date, without its silent rollovers.
 *
 * A SaneDate works in local time by default, or in UTC with `utc` set; its parts and ISO strings always speak in that
 * mode. The parts are properties to read and set: `year` (0 to 9999), `month` (1 to 12, not 0 to 11), `date` (the
 * day of the month), `hours`, `minutes`, `seconds` and `milliseconds`.
 *
 * Every change that would end up somewhere else than written throws: February 30, a month of 13, a local time skipped
 * by daylight saving time. Dates often end up in contracts, and a date that silently moved is worse than an error.
 * Only `move` rolls over on purpose: by days into the next months, by months to the end of a shorter month, and past
 * an hour skipped by daylight saving time.
 *
 * ISO strings are read forgivingly: `'1-2-3 4:5:6.7'` is fine, and `getIsoString()` writes it back as
 * `'0001-02-03T04:05:06.700+…'`. A string without offset is local time; with "Z" or an offset it is that moment,
 * shown in the SaneDate's mode.
 *
 * @memberof Dates:SaneDate
 * @alias SaneDate
 * @see format
 * @example
 * const deadline = new SaneDate('2016-02-29T12:00:00Z', null, null, null, null, null, null, true);
 * deadline.getIsoString();
 * //=> '2016-02-29T12:00:00Z'
 *
 * deadline.year = 2017;
 * //=> throws Error('Dates:SaneDate.year | the change to 2017 gives no existing date')
 *
 * deadline.move('months', 1).getIsoString();
 * //=> '2016-03-29T12:00:00Z'
 *
 * new SaneDate(2016, 1, 31, 23, 59, 0, 0, true).forward({days : 1, minutes : 1}).getIsoDateString();
 * //=> '2016-02-02'
 **/
export class SaneDate {

	/** @type {Date} */
	#date;
	/** @type {boolean} */
	#utc = false;



	/**
	 * Creates a SaneDate from a date, an ISO string, a timestamp or parts; without arguments, the current moment.
	 *
	 * Parts given after the first argument replace those of the initial value. A number as the first argument is a
	 * timestamp alone, but the year when parts follow; without an initial value, missing parts are those of
	 * 1970-01-01 00:00. The parts are read in the mode `utc` sets.
	 *
	 * @param {?(Date|SaneDate|TypeDef_DateLike|string|number)} [initialValueOrYear=null] - a Date or SaneDate (copied),
	 *   an ISO string, an object with an ISO string method, a timestamp in milliseconds, or, with parts following,
	 *   the year
	 * @param {?number} [month=null] - the month, 1 to 12
	 * @param {?number} [date=null] - the day of the month, 1 to 31
	 * @param {?number} [hours=null] - the hours, 0 to 23
	 * @param {?number} [minutes=null] - the minutes, 0 to 59
	 * @param {?number} [seconds=null] - the seconds, 0 to 59
	 * @param {?number} [milliseconds=null] - the milliseconds, 0 to 999
	 * @param {?boolean} [utc=false] - true for UTC mode, also for reading the parts
	 * @throws {Error} if the initial value is not usable, or an ISO string not parsable
	 * @throws {Error} if a part is out of range, or the parts give no existing date
	 * @throws {Error} if the year is outside 0 to 9999
	 **/
	constructor(
		initialValueOrYear=null,
		month=null,
		date=null,
		hours=null,
		minutes=null,
		seconds=null,
		milliseconds=null,
		utc=false
	){
		const
			__methodName__ = 'constructor',
			givenParts = {month, date, hours, minutes, seconds, milliseconds},
			hasGivenParts = Object.values(givenParts).some(part => hasValue(part)),
			dateLikeIsoString = getIsoStringOfDateLike(initialValueOrYear)
		;

		this.#utc = orDefault(utc, false, 'bool');

		let initialDate;
		if( initialValueOrYear instanceof SaneDate ){
			initialDate = initialValueOrYear.getVanillaDate();
		} else if( isDate(initialValueOrYear) ){
			initialDate = new Date(initialValueOrYear.getTime());
		} else if( isString(initialValueOrYear) ){
			initialDate = parseIsoString(initialValueOrYear, __methodName__);
		} else if( isNumber(initialValueOrYear) && !hasGivenParts ){
			initialDate = new Date(initialValueOrYear);
		} else if( isNumber(initialValueOrYear) || !hasValue(initialValueOrYear) ){
			initialDate = hasGivenParts ? new Date(0) : new Date();
		} else if( hasValue(dateLikeIsoString) ){
			initialDate = parseIsoString(dateLikeIsoString, __methodName__);
		}

		assert(
			isDate(initialDate) && !isNaN(initialDate.getTime()),
			`${saneDateErrorPrefix(__methodName__)} | initial value is no usable date`
		);

		if( hasGivenParts ){
			const
				hasInitialParts = hasValue(initialValueOrYear) && !isNumber(initialValueOrYear),
				parts = hasInitialParts
					? getDateParts(initialDate, this.#utc)
					: {year : 1970, month : 1, date : 1, hours : 0, minutes : 0, seconds : 0, milliseconds : 0}
			;

			if( isNumber(initialValueOrYear) ){
				parts.year = initialValueOrYear;
			}
			Object.entries(givenParts).filter(([, value]) => hasValue(value)).forEach(([part, value]) => {
				parts[part] = value;
			});

			Object.entries(parts).forEach(([part, value]) => this.#assertPartValue(part, value, __methodName__));
			// only parts replacing those of a given date keep its offset; free parts take a repeated time's first
			// occurrence, as an ISO string does
			initialDate = createDateFromParts(
				parts,
				this.#utc,
				hasInitialParts ? getOffsetMinutes(initialDate) : null
			);
			assert(hasValue(initialDate), `${saneDateErrorPrefix(__methodName__)} | the parts give no existing date`);
		}

		this.#date = initialDate;
		this.#assertYearRange(__methodName__);
	}



	/**
	 * Whether the SaneDate works in UTC instead of local time: its parts, ISO strings and formats speak in this mode.
	 * Switching it keeps the moment and changes how it reads; a switch that would read a year outside 0 to 9999 is
	 * refused and changes nothing.
	 *
	 * @type {boolean}
	 * @throws {Error} if the year in the new mode is outside 0 to 9999
	 **/
	get utc(){
		return this.#utc;
	}

	set utc(utc){
		const previousUtc = this.#utc;

		this.#utc = !!utc;
		try {
			this.#assertYearRange('utc');
		} catch(error){
			this.#utc = previousUtc;
			throw error;
		}
	}



	/**
	 * The year, 0 to 9999.
	 *
	 * Setting a year that turns February 29 into a day that does not exist throws.
	 *
	 * @type {number}
	 **/
	get year(){
		return this.#getPart('year');
	}

	set year(year){
		this.#setPart('year', year);
	}



	/**
	 * The month, 1 to 12.
	 *
	 * Setting a month that does not have the current day of the month throws.
	 *
	 * @type {number}
	 **/
	get month(){
		return this.#getPart('month');
	}

	set month(month){
		this.#setPart('month', month);
	}



	/**
	 * The day of the month, 1 to 31; for the day of the week, see `getWeekDay`.
	 *
	 * Setting a day the month does not have throws.
	 *
	 * @type {number}
	 **/
	get date(){
		return this.#getPart('date');
	}

	set date(date){
		this.#setPart('date', date);
	}



	/**
	 * The hours, 0 to 23.
	 *
	 * In local time, setting an hour skipped by a change to daylight saving time throws.
	 *
	 * @type {number}
	 **/
	get hours(){
		return this.#getPart('hours');
	}

	set hours(hours){
		this.#setPart('hours', hours);
	}



	/**
	 * The minutes, 0 to 59.
	 *
	 * @type {number}
	 **/
	get minutes(){
		return this.#getPart('minutes');
	}

	set minutes(minutes){
		this.#setPart('minutes', minutes);
	}



	/**
	 * The seconds, 0 to 59.
	 *
	 * @type {number}
	 **/
	get seconds(){
		return this.#getPart('seconds');
	}

	set seconds(seconds){
		this.#setPart('seconds', seconds);
	}



	/**
	 * The milliseconds, 0 to 999.
	 *
	 * @type {number}
	 **/
	get milliseconds(){
		return this.#getPart('milliseconds');
	}

	set milliseconds(milliseconds){
		this.#setPart('milliseconds', milliseconds);
	}



	/**
	 * Returns the day of the week as a number from 1 to 7, counted from Monday or another first day.
	 *
	 * @param {?TypeDef_WeekDayName} [startingWith='monday'] - the day counted as 1
	 * @returns {number} the day of the week, 1 to 7
	 * @throws {Error} if startingWith is no day of the week
	 *
	 * @see getWeekDayName
	 * @example
	 * const releaseDay = new SaneDate('2018-02-28');
	 *
	 * releaseDay.getWeekDay();
	 * //=> 3
	 *
	 * releaseDay.getWeekDay('sunday');
	 * //=> 4
	 **/
	getWeekDay(startingWith='monday'){
		const __methodName__ = 'getWeekDay';

		startingWith = orDefault(startingWith, 'monday', 'str');
		assert(
			WEEK_DAY_NAMES.includes(startingWith),
			`${saneDateErrorPrefix(__methodName__)} | unknown week day "${startingWith}"`
		);

		return ((this.#getWeekDayIndex() - WEEK_DAY_NAMES.indexOf(startingWith) + 7) % 7) + 1;
	}



	/**
	 * Returns the day of the week by its English name, in lower case.
	 *
	 * @returns {TypeDef_WeekDayName} the day of the week
	 *
	 * @see getWeekDay
	 * @example
	 * new SaneDate('2018-02-28').getWeekDayName();
	 * //=> 'wednesday'
	 **/
	getWeekDayName(){
		return WEEK_DAY_NAMES[this.#getWeekDayIndex()];
	}



	/**
	 * Returns the offset from UTC as an ISO string writes it: "Z" in UTC mode and where local time is UTC, else such
	 * as "+09:30" or "-02:00".
	 *
	 * @returns {string} the offset
	 *
	 * @example
	 * new SaneDate(0, null, null, null, null, null, null, true).getTimezone();
	 * //=> 'Z'
	 **/
	getTimezone(){
		const offsetMinutes = this.#utc ? 0 : getOffsetMinutes(this.#date);

		return (offsetMinutes === 0) ? 'Z' : formatOffset(offsetMinutes, true);
	}



	/**
	 * Returns the date as an ISO date string, in the SaneDate's mode: unlike Date's, this is the local date unless
	 * in UTC mode.
	 *
	 * @returns {string} the date, such as "2016-04-07"
	 *
	 * @see getIsoString
	 * @example
	 * new SaneDate('2016-4-7 13:37').getIsoDateString();
	 * //=> '2016-04-07'
	 **/
	getIsoDateString(){
		return `${pad(this.year, '0', 4)}-${pad(this.month, '0', 2)}-${pad(this.date, '0', 2)}`;
	}



	/**
	 * Returns the time as an ISO time string, in the SaneDate's mode: unlike Date's, this is the local time unless in
	 * UTC mode. Milliseconds are written only if there are any.
	 *
	 * @param {?boolean} [withTimezone=true] - true to end with the offset, such as "Z" or "+02:00"
	 * @returns {string} the time, such as "13:37:00.123+02:00"
	 *
	 * @see getIsoString
	 * @example
	 * const meeting = new SaneDate('2016-04-07T13:37:00.5Z', null, null, null, null, null, null, true);
	 *
	 * meeting.getIsoTimeString();
	 * //=> '13:37:00.500Z'
	 *
	 * meeting.getIsoTimeString(false);
	 * //=> '13:37:00.500'
	 **/
	getIsoTimeString(withTimezone=true){
		withTimezone = orDefault(withTimezone, true, 'bool');

		const milliseconds = this.milliseconds;

		return `${pad(this.hours, '0', 2)}:${pad(this.minutes, '0', 2)}:${pad(this.seconds, '0', 2)}${
			(milliseconds > 0) ? `.${pad(milliseconds, '0', 3)}` : ''
		}${
			withTimezone ? this.getTimezone() : ''
		}`;
	}



	/**
	 * Returns the date and time as an ISO string, in the SaneDate's mode: unlike Date's, this is local time unless in
	 * UTC mode, with the offset to tell which.
	 *
	 * @param {?boolean} [withSeparator=true] - true to separate date and time with "T", false for a space
	 * @param {?boolean} [withTimezone=true] - true to end with the offset, such as "Z" or "+02:00"
	 * @returns {string} the ISO string, such as "2016-04-07T13:37:00.123+02:00"
	 *
	 * @see getIsoDateString
	 * @see getIsoTimeString
	 * @example
	 * const meeting = new SaneDate('2016-04-07T13:37:00Z', null, null, null, null, null, null, true);
	 *
	 * meeting.getIsoString();
	 * //=> '2016-04-07T13:37:00Z'
	 *
	 * meeting.getIsoString(false, false);
	 * //=> '2016-04-07 13:37:00'
	 **/
	getIsoString(withSeparator=true, withTimezone=true){
		withSeparator = orDefault(withSeparator, true, 'bool');

		return `${this.getIsoDateString()}${withSeparator ? 'T' : ' '}${this.getIsoTimeString(withTimezone)}`;
	}



	/**
	 * Returns the ISO string, as `getIsoString()` does, so `JSON.stringify` writes a SaneDate as one, as it does a
	 * Date.
	 *
	 * @returns {string} the ISO string
	 *
	 * @example
	 * JSON.stringify({start : new SaneDate('2016-04-07T13:37:00Z', null, null, null, null, null, null, true)});
	 * //=> '{"start":"2016-04-07T13:37:00Z"}'
	 **/
	toJSON(){
		return this.getIsoString();
	}



	/**
	 * Formats the date for people, as `format` does, in the SaneDate's mode: in UTC mode the time zone is UTC, unless
	 * the options name another one.
	 *
	 * @param {?("full"|"long"|"medium"|"short"|"none"|string)} [definition='long'] - a preset style, "none" or null for
	 *   the options alone, or a format of your own (see `format`)
	 * @param {?(string|Array<string>)} [locale='en-US'] - the locale for preset styles, or a list of fallbacks
	 * @param {?("datetime"|"date"|"time")} [type='datetime'] - which parts a preset style shows
	 * @param {?TypeDef_DateTimeFormatOptions} [options=null] - options for `Intl.DateTimeFormat`, applied after the
	 *   preset style; `timeZone` also applies to a format of your own
	 * @returns {string} the formatted date
	 * @throws {Error} if type is none of "datetime", "date" and "time"
	 * @throws {RangeError} if a locale is malformed, or the time zone or another option unknown to the browser
	 *
	 * @see format
	 * @example
	 * const launch = new SaneDate('2016-02-28T18:35:06Z', null, null, null, null, null, null, true);
	 *
	 * launch.format('short', 'de-DE');
	 * //=> '28.02.16, 18:35'
	 *
	 * launch.format('YYYY-MM-DD HH:mm Z');
	 * //=> '2016-02-28 18:35 +00:00'
	 **/
	format(definition='long', locale='en-US', type='datetime', options=null){
		const formatOptions = {...orDefault(options, {})};

		if( this.#utc && !hasValue(formatOptions.timeZone) ){
			formatOptions.timeZone = 'UTC';
		}

		return format(this.#date, definition, locale, type, formatOptions);
	}



	/**
	 * Returns a copy of the wrapped JavaScript Date, for everything SaneDate does not offer.
	 *
	 * @returns {Date} a new Date at the same moment
	 *
	 * @example
	 * new SaneDate('2016-04-07T13:37:00Z').getVanillaDate().toISOString();
	 * //=> '2016-04-07T13:37:00.000Z'
	 **/
	getVanillaDate(){
		return new Date(this.#date.getTime());
	}



	/**
	 * Compares the SaneDate with another date on the time axis.
	 *
	 * "date" compares only the calendar dates, read in this SaneDate's mode for both, so two local times on the same
	 * local day are the same date.
	 *
	 * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - a SaneDate, or anything the
	 *   constructor takes as its first argument
	 * @param {?("datetime"|"date")} [type='datetime'] - "date" to ignore the time of day
	 * @param {?boolean} [withMilliseconds=true] - false to ignore milliseconds in a "datetime" comparison
	 * @returns {number} -1 if this date is earlier, 0 if the same, 1 if later
	 * @throws {Error} if the other date is not usable
	 * @throws {Error} if type is neither "datetime" nor "date"
	 *
	 * @see isBefore
	 * @see isAfter
	 * @see isSame
	 * @example
	 * const opening = new SaneDate('2016-04-07T09:00:00');
	 *
	 * opening.compareTo('2016-04-07T18:00:00');
	 * //=> -1
	 *
	 * opening.compareTo('2016-04-07T18:00:00', 'date');
	 * //=> 0
	 **/
	compareTo(initialValueOrSaneDate, type='datetime', withMilliseconds=true){
		const __methodName__ = 'compareTo';

		type = orDefault(type, 'datetime', 'str');
		withMilliseconds = orDefault(withMilliseconds, true, 'bool');

		assert(
			['datetime', 'date'].includes(type),
			`${saneDateErrorPrefix(__methodName__)} | type must be "datetime" or "date"`
		);

		const otherDate = new SaneDate(initialValueOrSaneDate).getVanillaDate();

		let ownValue, otherValue;
		if( type === 'date' ){
			const
				ownParts = getDateParts(this.#date, this.#utc),
				otherParts = getDateParts(otherDate, this.#utc)
			;
			ownValue = (ownParts.year * 10000) + (ownParts.month * 100) + ownParts.date;
			otherValue = (otherParts.year * 10000) + (otherParts.month * 100) + otherParts.date;
		} else {
			const precision = withMilliseconds ? 1 : 1000;
			ownValue = Math.floor(this.#date.getTime() / precision);
			otherValue = Math.floor(otherDate.getTime() / precision);
		}

		return Math.sign(ownValue - otherValue);
	}



	/**
	 * Returns whether the SaneDate is earlier than another date.
	 *
	 * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - a SaneDate, or anything the
	 *   constructor takes as its first argument
	 * @param {?("datetime"|"date")} [type='datetime'] - "date" to ignore the time of day
	 * @param {?boolean} [withMilliseconds=true] - false to ignore milliseconds in a "datetime" comparison
	 * @returns {boolean} true if this date is earlier
	 * @throws {Error} if the other date is not usable
	 *
	 * @see compareTo
	 * @example
	 * new SaneDate('2016-04-07').isBefore('2016-04-08');
	 * //=> true
	 **/
	isBefore(initialValueOrSaneDate, type='datetime', withMilliseconds=true){
		return this.compareTo(initialValueOrSaneDate, type, withMilliseconds) === -1;
	}



	/**
	 * Returns whether the SaneDate is later than another date.
	 *
	 * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - a SaneDate, or anything the
	 *   constructor takes as its first argument
	 * @param {?("datetime"|"date")} [type='datetime'] - "date" to ignore the time of day
	 * @param {?boolean} [withMilliseconds=true] - false to ignore milliseconds in a "datetime" comparison
	 * @returns {boolean} true if this date is later
	 * @throws {Error} if the other date is not usable
	 *
	 * @see compareTo
	 * @example
	 * new SaneDate('2016-04-07').isAfter('2016-04-08');
	 * //=> false
	 **/
	isAfter(initialValueOrSaneDate, type='datetime', withMilliseconds=true){
		return this.compareTo(initialValueOrSaneDate, type, withMilliseconds) === 1;
	}



	/**
	 * Returns whether the SaneDate is at the same moment as another date, or on the same date.
	 *
	 * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - a SaneDate, or anything the
	 *   constructor takes as its first argument
	 * @param {?("datetime"|"date")} [type='datetime'] - "date" to ignore the time of day
	 * @param {?boolean} [withMilliseconds=true] - false to ignore milliseconds in a "datetime" comparison
	 * @returns {boolean} true if both are the same
	 * @throws {Error} if the other date is not usable
	 *
	 * @see compareTo
	 * @example
	 * new SaneDate('2016-04-07T09:00:00').isSame('2016-04-07T18:00:00', 'date');
	 * //=> true
	 **/
	isSame(initialValueOrSaneDate, type='datetime', withMilliseconds=true){
		return this.compareTo(initialValueOrSaneDate, type, withMilliseconds) === 0;
	}



	/**
	 * Moves the date by an amount of a unit, or by several units at once; negative amounts move back.
	 *
	 * Years, months and days move by the calendar and keep the time of day, also across a change to daylight saving
	 * time; hours and smaller units move by elapsed time. Several units apply from years down to milliseconds. In
	 * local time, a calendar move that lands in an hour skipped by the change to daylight saving time moves on by the
	 * skipped hour (02:30 becomes 03:30), so a long move never fails for that.
	 *
	 * Days roll over into the next months and years. Months and years that would land on a day the target month does
	 * not have end on its last day instead (January 31 plus one month is February 28 or 29), unless allowOverflow lets
	 * the date roll over into the next month, as a JavaScript Date does (March 2 or 3).
	 *
	 * @param {TypeDef_TimeUnit|TypeDef_TimeOffset} unitOrOffsets - the unit to move by, or amounts by unit
	 * @param {?number} [amount=0] - the amount, an integer; ignored with amounts by unit
	 * @param {?boolean} [allowOverflow=false] - true to let month and year moves roll over into the next month
	 * @returns {SaneDate} the SaneDate itself, moved
	 * @throws {Error} if a unit is unknown or an amount is no integer
	 * @throws {Error} if the result is outside the years 0 to 9999
	 *
	 * @see forward
	 * @see backward
	 * @example
	 * const invoice = new SaneDate('2016-01-31T10:00:00Z', null, null, null, null, null, null, true);
	 *
	 * invoice.move('months', 1).getIsoString();
	 * //=> '2016-02-29T10:00:00Z'
	 *
	 * invoice.move({days : -1, hours : 2}).getIsoString();
	 * //=> '2016-02-28T12:00:00Z'
	 *
	 * new SaneDate('2016-01-31T10:00:00Z', null, null, null, null, null, null, true)
	 *   .move('months', 1, true).getIsoDateString();
	 * //=> '2016-03-02'
	 **/
	move(unitOrOffsets, amount=0, allowOverflow=false){
		const
			__methodName__ = 'move',
			offsets = normalizeMoveOffsets(unitOrOffsets, amount, __methodName__)
		;

		allowOverflow = orDefault(allowOverflow, false, 'bool');

		let movedDate = new Date(this.#date.getTime());
		Object.entries(MOVE_UNITS).filter(([unit]) => offsets[unit] !== undefined).forEach(([unit, definition]) => {
			const unitAmount = offsets[unit];

			if( unitAmount === 0 ) return;

			if( !definition.isCalendarUnit ){
				movedDate = new Date(movedDate.getTime() + (unitAmount * definition.ms));
			} else if( unit === 'days' ){
				const datePart = this.#utc ? 'UTCDate' : 'Date';
				movedDate[`set${datePart}`](movedDate[`get${datePart}`]() + unitAmount);
			} else {
				const
					parts = getDateParts(movedDate, this.#utc),
					monthIndex = (parts.year * 12) + (parts.month - 1) + ((unit === 'years') ? unitAmount * 12 : unitAmount),
					targetYear = Math.floor(monthIndex / 12),
					targetMonth = (monthIndex - (targetYear * 12)) + 1,
					dayCount = getDaysInMonth(targetYear, targetMonth)
				;

				const prefix = this.#utc ? 'UTC' : '';
				movedDate[`set${prefix}FullYear`](
					targetYear,
					targetMonth - 1,
					allowOverflow ? parts.date : Math.min(parts.date, dayCount)
				);
			}
		});

		assert(!isNaN(movedDate.getTime()), `${saneDateErrorPrefix(__methodName__)} | the move gives no valid date`);

		const previousDate = this.#date;
		this.#date = movedDate;
		try {
			this.#assertYearRange(__methodName__);
		} catch(error){
			this.#date = previousDate;
			throw error;
		}

		return this;
	}



	/**
	 * Moves the date forward, as `move` does with positive amounts.
	 *
	 * @param {TypeDef_TimeUnit|TypeDef_TimeOffset} unitOrOffsets - the unit to move by, or amounts by unit
	 * @param {?number} [amount=0] - the amount, a positive integer or 0; ignored with amounts by unit
	 * @param {?boolean} [allowOverflow=false] - true to let month and year moves roll over into the next month
	 * @returns {SaneDate} the SaneDate itself, moved
	 * @throws {Error} if a unit is unknown, or an amount is no integer or negative
	 * @throws {Error} if the result is outside the years 0 to 9999
	 *
	 * @see move
	 * @see backward
	 * @example
	 * new SaneDate('2016-04-07T22:00:00Z', null, null, null, null, null, null, true)
	 *   .forward({days : 1, hours : 8})
	 *   .getIsoString();
	 * //=> '2016-04-09T06:00:00Z'
	 **/
	forward(unitOrOffsets, amount=0, allowOverflow=false){
		const
			__methodName__ = 'forward',
			offsets = normalizeMoveOffsets(unitOrOffsets, amount, __methodName__)
		;

		Object.values(offsets).forEach(unitAmount => {
			assert(unitAmount >= 0, `${saneDateErrorPrefix(__methodName__)} | amounts must be >= 0`);
		});

		return this.move(offsets, null, allowOverflow);
	}



	/**
	 * Moves the date back, as `move` does with negative amounts.
	 *
	 * @param {TypeDef_TimeUnit|TypeDef_TimeOffset} unitOrOffsets - the unit to move by, or amounts by unit
	 * @param {?number} [amount=0] - the amount to move back, a positive integer or 0; ignored with amounts by unit
	 * @param {?boolean} [allowOverflow=false] - true to let month and year moves roll over into the next month
	 * @returns {SaneDate} the SaneDate itself, moved
	 * @throws {Error} if a unit is unknown, or an amount is no integer or negative
	 * @throws {Error} if the result is outside the years 0 to 9999
	 *
	 * @see move
	 * @see forward
	 * @example
	 * new SaneDate('2016-03-31T12:00:00Z', null, null, null, null, null, null, true)
	 *   .backward('months', 1)
	 *   .getIsoDateString();
	 * //=> '2016-02-29'
	 **/
	backward(unitOrOffsets, amount=0, allowOverflow=false){
		const
			__methodName__ = 'backward',
			offsets = normalizeMoveOffsets(unitOrOffsets, amount, __methodName__)
		;

		Object.entries(offsets).forEach(([unit, unitAmount]) => {
			assert(unitAmount >= 0, `${saneDateErrorPrefix(__methodName__)} | amounts must be >= 0`);
			offsets[unit] = (unitAmount === 0) ? 0 : -unitAmount;
		});

		return this.move(offsets, null, allowOverflow);
	}



	/**
	 * Returns the time between the SaneDate and another date, split into units from the largest one asked for down to
	 * milliseconds.
	 *
	 * Days are the largest unit, since months and years have no fixed length; a day is 24 hours. By default, the
	 * span counts the same either way; with relative, it is negative where the other date is later.
	 *
	 * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - a SaneDate, or anything the
	 *   constructor takes as its first argument
	 * @param {?("days"|"hours"|"minutes"|"seconds"|"milliseconds")} [largestUnit='days'] - the largest unit in the
	 *   result
	 * @param {?boolean} [relative=false] - true for negative amounts where the other date is later
	 * @returns {TypeDef_TimeDelta} the span by unit, such as {days : 1, hours : 2, minutes : 3, seconds : 4,
	 *   milliseconds : 5}
	 * @throws {Error} if the other date is not usable
	 * @throws {Error} if largestUnit is unknown
	 *
	 * @see compareTo
	 * @example
	 * const start = new SaneDate('2016-04-07T10:00:00Z');
	 *
	 * start.getDelta('2016-04-08T12:03:04.005Z');
	 * //=> {days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5}
	 *
	 * start.getDelta('2016-04-08T12:03:04.005Z', 'hours', true);
	 * //=> {hours : -26, minutes : -3, seconds : -4, milliseconds : -5}
	 **/
	getDelta(initialValueOrSaneDate, largestUnit='days', relative=false){
		const
			__methodName__ = 'getDelta',
			deltaUnits = Object.keys(DELTA_UNITS)
		;

		largestUnit = orDefault(largestUnit, 'days', 'str');
		relative = orDefault(relative, false, 'bool');

		assert(
			deltaUnits.includes(largestUnit),
			`${saneDateErrorPrefix(__methodName__)} | largest unit must be one of ${deltaUnits.join(', ')}`
		);

		const
			difference = this.#date.getTime() - new SaneDate(initialValueOrSaneDate).getVanillaDate().getTime(),
			sign = (relative && (difference < 0)) ? -1 : 1,
			delta = {}
		;

		let remainder = Math.abs(difference);
		deltaUnits.slice(deltaUnits.indexOf(largestUnit)).forEach(unit => {
			const unitAmount = Math.floor(remainder / DELTA_UNITS[unit]);

			remainder -= unitAmount * DELTA_UNITS[unit];
			// no -0 for units without anything
			delta[unit] = (unitAmount === 0) ? 0 : sign * unitAmount;
		});

		return delta;
	}



	/**
	 * Returns a copy of the SaneDate, in the same mode, to move or change without touching the original.
	 *
	 * @returns {SaneDate} the copy
	 *
	 * @example
	 * const start = new SaneDate('2016-04-07T10:00:00Z', null, null, null, null, null, null, true);
	 * const end = start.clone().forward('hours', 8);
	 *
	 * [start.hours, end.hours];
	 * //=> [10, 18]
	 **/
	clone(){
		return new SaneDate(this, null, null, null, null, null, null, this.#utc);
	}



	/**
	 * Reads a part of the date in the SaneDate's mode.
	 *
	 * @param {string} part - a key of DATE_PARTS
	 * @returns {number} the part's value, the month 1 to 12
	 **/
	#getPart(part){
		return getDateParts(this.#date, this.#utc)[part];
	}



	/**
	 * Reads the day of the week in the SaneDate's mode, as an index of WEEK_DAY_NAMES. Date counts from Sunday, the
	 * names start with Monday.
	 *
	 * @returns {number} the day of the week, 0 for Monday to 6 for Sunday
	 **/
	#getWeekDayIndex(){
		return ((this.#utc ? this.#date.getUTCDay() : this.#date.getDay()) + 6) % 7;
	}



	/**
	 * Changes a part of the date in the SaneDate's mode, refusing every change that ends up anywhere else than
	 * written, such as February 30.
	 *
	 * @param {string} part - a key of DATE_PARTS
	 * @param {*} value - the new value
	 * @throws {Error} if the value is no integer in the part's range, or the change gives no existing date
	 **/
	#setPart(part, value){
		this.#assertPartValue(part, value, part);

		const changedDate = createDateFromParts(
			{...getDateParts(this.#date, this.#utc), [part] : value},
			this.#utc,
			getOffsetMinutes(this.#date)
		);

		assert(
			hasValue(changedDate),
			`${saneDateErrorPrefix(part)} | the change to ${value} gives no existing date`
		);

		this.#date = changedDate;
	}



	/**
	 * Checks that a value fits a part: an integer within the part's range.
	 *
	 * @param {string} part - a key of DATE_PARTS
	 * @param {*} value - the value to check
	 * @param {string} methodName - the public member's name, for error messages
	 * @throws {Error} if the value does not fit
	 **/
	#assertPartValue(part, value, methodName){
		const {min, max} = DATE_PARTS[part];

		assert(
			isInt(value) && (value >= min) && (value <= max),
			`${saneDateErrorPrefix(methodName)} | ${part} must be an integer from ${min} to ${max}, is ${value}`
		);
	}



	/**
	 * Checks that the date's year, in the SaneDate's mode, is within 0 to 9999.
	 *
	 * @param {string} methodName - the public member's name, for error messages
	 * @throws {Error} if the year is outside
	 **/
	#assertYearRange(methodName){
		const year = this.#getPart('year');

		assert(
			(year >= DATE_PARTS.year.min) && (year <= DATE_PARTS.year.max),
			`${saneDateErrorPrefix(methodName)} | year must be from 0 to 9999, is ${year}`
		);
	}

}
