// generated from source/dates.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Dates
 */
/**
 * @namespace Dates:format
 */
/**
 * Returns a formatted string, representing the date in a verbose, non-technical or custom way.
 *
 * Under the hood, this uses Intl.DateTimeFormat, which is widely supported and convenient to use
 * for most widely used locales.
 *
 * The "definition" may be a format shortcut ("full", "long", "medium" or "short") for "dateStyle"
 * (and "timeStyle" if the "type" is "datetime") or a format string, for a custom format, using these tokens:
 *
 * YY      18         two-digit year;
 * YYYY    2018       four-digit year;
 * M       1-12       the month, beginning at 1;
 * MM      01-12      the month, 2-digits;
 * D       1-31       the day of the month;
 * DD      01-31      the day of the month, 2-digits;
 * H       0-23       the hour;
 * HH      00-23      the hour, 2-digits;
 * h       1-12       the hour, 12-hour clock;
 * hh      01-12      the hour, 12-hour clock, 2-digits;
 * m       0-59       the minute;
 * mm      00-59      the minute, 2-digits;
 * s       0-59       the second;
 * ss      00-59      the second, 2-digits;
 * SSS     000-999    the millisecond, 3-digits;
 * Z       +05:00     the offset from UTC, ±HH:mm;
 * ZZ      +0500      the offset from UTC, ±HHmm;
 * A       AM PM;
 * a       am pm;
 *
 * Using these, you could create your own ISO string like this:
 * "YYYY-MM-DDTHH:mm:ss.SSSZ"
 *
 * If you use "full", "long", "medium" or "short" instead, you'll use the DateTimeFormatters built-in, preset
 * format styles for localized dates, based on the given locale(s).
 *
 * @param {Date} date - the date to format
 * @param {?"full"|"long"|"medium"|"short"|"none"|string} [definition='long'] - either a preset style to quickly define
 *   a format style, by setting shortcuts for dateStyle and timeStyle (if type is "datetime"),
 *   set to "none" or nullish value to skip formatting;
 *   alternatively, define this as a format string to use a custom format
 * @param {string|Array.<string>} [locale='en-US'] - locale to use for date format and text generation,
 *   use an array to define fallback; always falls back to "en-US" if nothing else works
 * @param {"datetime"|"date"|"time"} [type='datetime'] - defines which parts should be rendered
 * @param {?DateTimeFormatOptions} [options=null] - options to pass to the Intl.DateTimeFormat constructor;
 *   is applied last, so should override anything defined before
 * @returns {string} - the formatted date/time string
 *
 * @memberof Dates:format
 * @alias format
 * @variation Dates
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#style_shortcuts
 * @example
 * format(new Date(), 'de-DE', 'long', 'datetime', {timeZone : 'UTC'})
 * //=> '12. Dezember 2023 um 02:00:00 UTC'
 *
 * format(new Date(), 'YYYY-MM-DDTHH:mm:ss.SSSZ')
 * //=> '2023-12-12T02:00:00'
 */
export declare function format(date: Date, definition?: ("full" | null) | "long" | "medium" | "short" | "none" | string, locale?: string | Array<string>, type?: "datetime" | "date" | "time", options?: DateTimeFormatOptions | null): string;
export type TypeDef_DateLikeIsoStringGetter = () => string;
export type TypeDef_DateLike = {
    /**
     * - Returns the value as an ISO string (one version has to be
     * implemented).
     */
    toISOString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - Returns the value as an ISO string (one version has to be
     * implemented).
     */
    toIsoString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - Returns the value as an ISO string (one version has to
     * be implemented).
     */
    getISOString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - Returns the value as an ISO string (one version has to
     * be implemented).
     */
    getIsoString?: TypeDef_DateLikeIsoStringGetter;
};
export type TypeDef_TimeOffset = {
    /**
     * - negative or positive integer defining the offset from the current date in years
     */
    years?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in months
     */
    months?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in days
     */
    days?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in hours
     */
    hours?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in minutes
     */
    minutes?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in seconds
     */
    seconds?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in milliseconds
     */
    milliseconds?: number | null;
};
export type TypeDef_TimeDelta = {
    /**
     * - negative or positive integer defining the offset from the current date in days
     */
    days?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in hours
     */
    hours?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in minutes
     */
    minutes?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in seconds
     */
    seconds?: number | null;
    /**
     * - negative or positive integer defining the offset from the current date in milliseconds
     */
    milliseconds?: number | null;
};
/**
 * @namespace Dates:SaneDate
 **/
/**
 * Returns the value of a date-like object as an ISO string.
 *
 * @callback TypeDef_DateLikeIsoStringGetter
 * @returns {string} the value as an ISO string
 *
 * @memberof Dates
 */
/**
 * @typedef {Object} TypeDef_DateLike
 *
 * @property {TypeDef_DateLikeIsoStringGetter} [toISOString] - Returns the value as an ISO string (one version has to be
 *   implemented).
 * @property {TypeDef_DateLikeIsoStringGetter} [toIsoString] - Returns the value as an ISO string (one version has to be
 *   implemented).
 * @property {TypeDef_DateLikeIsoStringGetter} [getISOString] - Returns the value as an ISO string (one version has to
 *   be implemented).
 * @property {TypeDef_DateLikeIsoStringGetter} [getIsoString] - Returns the value as an ISO string (one version has to
 *   be implemented).
 *
 * @memberof Dates
 */
/**
 * @typedef {Object} TypeDef_TimeOffset
 *
 * @property {?number} [years=null] - negative or positive integer defining the offset from the current date in years
 * @property {?number} [months=null] - negative or positive integer defining the offset from the current date in months
 * @property {?number} [days=null] - negative or positive integer defining the offset from the current date in days
 * @property {?number} [hours=null] - negative or positive integer defining the offset from the current date in hours
 * @property {?number} [minutes=null] - negative or positive integer defining the offset from the current date in minutes
 * @property {?number} [seconds=null] - negative or positive integer defining the offset from the current date in seconds
 * @property {?number} [milliseconds=null] - negative or positive integer defining the offset from the current date in milliseconds
 *
 * @memberof Dates
 */
/**
 * @typedef {Object} TypeDef_TimeDelta
 *
 * @property {?number} [days=null] - negative or positive integer defining the offset from the current date in days
 * @property {?number} [hours=null] - negative or positive integer defining the offset from the current date in hours
 * @property {?number} [minutes=null] - negative or positive integer defining the offset from the current date in minutes
 * @property {?number} [seconds=null] - negative or positive integer defining the offset from the current date in seconds
 * @property {?number} [milliseconds=null] - negative or positive integer defining the offset from the current date in milliseconds
 *
 * @memberof Dates
 */
/**
 * SaneDate is a reimplementation of JavaScript date objects, trying to iron out all the small fails
 * which make you want to pull your hair while keeping the cool stuff in a streamlined manner.
 *
 * SaneDates operate between the years 0 and 9999.
 * If you create a new SaneDate, it starts off in local mode, always working in and returning local information, but
 * you may activate UTC mode by defining `utc = true`.
 *
 * Parsing an ISO string creates a local SaneDate if no timezone is defined, if you define "Z" or an offset, the
 * given string is interpreted as UTC info, so "2012-12-12T12:00:00" will set all parts as local information,
 * meaning, that the UTC representation may differ according to your timezone, while "2012-12-12T12:00:00Z" will
 * set all parts as UTC information, meaning that this is exactly what you get as the UTC representation, but your local
 * info will differ according to your timezone. "2012-12-12T12:00:00+02:00" on the other hand, will create UTC
 * information, with a negative offset of two hours, since this says: this datetime is two hours in the UTC future,
 * so the resulting UTC info will be at 10 o'clock, while your local info will behave according to your timezone in
 * regard to that info.
 *
 * The relevant date parts of a SaneDate, which are also available as attributes to get and set are:
 * "year", "month", "date" (not day!), "hours", "minutes", "seconds" and "milliseconds".
 *
 * Additionally, set UTC mode, using the "utc" property.
 *
 * SaneDates are very exception-happy and won't allow anything that changes or produces a date with implicit magic.
 * All automagic behavior of JS dates is an error here, so setting a month to 13 and expecting a year jump
 * will not work. Dates are very sensitive information and often used for contractual stuff, so anything coming out
 * differently than you defined it in the first place is very problematic. Every change to any single property triggers
 * a check if any side effects occurred at all and if the change results in the exact info being represented.
 * Any side effect or misrepresentation results in an exception, since something happened we did not expect or define.
 *
 * Months and week days are not zero based in SaneDates but begin with 1. Week days are not an attribute
 * (and not settable), but accessible via .getWeekDay().
 *
 * This whole implementation is heavily built around ISO strings, so building a date with one and getting one
 * to transfer should be forgiving, easy, and robust. Something like '1-2-3 4:5:6.7' is a usable ISO string
 * for SaneDate, but getIsoString() will return correctly formatted '0001-02-03T04:05:06.700'.
 *
 * For details, see implementation and class documentation.
 *
 * @memberof Dates:SaneDate
 * @name SaneDate
 * @see SaneDate
 * @see Dates.SaneDate
 * @example
 * let date = new SaneDate('1-2-3 4:5:6.7');
 * date = new SaneDate('2016-4-7');
 * date = new SaneDate('2016-04-07 13:37:00');
 * date = new SaneDate(2016, 4, 7);
 * date = new SaneDate(2016, 4, 7, 13, 37, 0, 999);
 * date.year = 2000;
 * date.forward('hours', 42);
 * date.utc = true;
 */
declare class SaneDate {
    #private;
    /**
     * Defines if the date should behave as a UTC date instead of a local date (which is the default).
     *
     * @type {boolean}
     */
    utc: boolean;
    /**
     * The date's year in the range of 0 to 9999.
     *
     * Throws an Error if the year is invalid or out of range.
     *
     * @type {number}
     */
    year: number;
    /**
     * The date's month in the range of 1 to 12.
     *
     * Throws an Error if the month is invalid or out of range.
     *
     * @type {number}
     */
    month: number;
    /**
     * The date's day of the month in the range of 1 to 31.
     *
     * Throws an Error if the date is invalid or out of range.
     *
     * @type {number}
     */
    date: number;
    /**
     * The date's hours in the range of 0 to 23.
     *
     * Throws an Error if the hours are invalid or out of range.
     *
     * @type {number}
     */
    hours: number;
    /**
     * The date's minutes in the range of 0 to 59.
     *
     * Throws an Error if the minutes are invalid or out of range.
     *
     * @type {number}
     */
    minutes: number;
    /**
     * The date's seconds in the range of 0 to 59.
     *
     * Throws an Error if the seconds are invalid or out of range.
     *
     * @type {number}
     */
    seconds: number;
    /**
     * The date's milliseconds in the range of 0 to 999.
     *
     * Throws an Error if the milliseconds are invalid or out of range.
     *
     * @type {number}
     */
    milliseconds: number;
    /**
     * Creates a new SaneDate, either based on Date.now(), a given initial value, or given date parts.
     *
     * @param {?Date|SaneDate|TypeDef_DateLike|string|number} [initialValueOrYear=null] - something, that can be used
     *   to construct an initial value, this may be a vanilla JS Date, a SaneDate, a parsable string, a unix timestamp
     *   or an object implementing a "toISOString"/"toIsoString"/"getISOString"/"getIsoString" method;
     *   if this is a number, it will be treated as the year between 0 and 9999, if any other parameter is set as well;
     *   if nullish and all other parameters are not set either, the initial value is Date.now()
     * @param {?number} [month=null] - month between 1 and 12, to set in initial value
     * @param {?number} [date=null] - date between 1 and 31, to set in initial value
     * @param {?number} [hours=null] - hours between 0 and 23, to set in initial value
     * @param {?number} [minutes=null] - minutes between 0 and 59, to set in initial value
     * @param {?number} [seconds=null] - seconds between 0 and 59, to set in initial value
     * @param {?number} [milliseconds=null] - milliseconds between 0 and 999, to set in initial value
     * @param {boolean} [utc=false] - define if the date should be created as a UTC date instead of a local one
     * @throws {Error} if created date is invalid
     */
    constructor(initialValueOrYear?: (Date | null) | SaneDate | TypeDef_DateLike | string | number, month?: number | null, date?: number | null, hours?: number | null, minutes?: number | null, seconds?: number | null, milliseconds?: number | null, utc?: boolean);
    /**
     * Creates getters and setters to easily access and change date properties by using property assignments
     * instead of method calls. This method provides most of the public interface of every SaneDate object.
     *
     * @private
     */
    private #createDatePartGettersAndSetters;
    /**
     * Returns the current day of the week as a number between 1 and 7 or an English day name.
     * This method counts days the European way, starting with Monday, but you can change this
     * behavior using the first parameter (if your week starts with Sunday or Friday, for example).
     *
     * @param {"monday"|"tuesday"|"wednesday"|"thursday"|"friday"|"saturday"|"sunday"} [startingWith='monday'] - set to
     *   the english day, which is the first day of the week
     * @param {boolean} [asName=false] - set to true, if you'd like the method to return
     *   english day names instead of an index
     * @returns {number|string} weekday index between 1 and 7 or english name of the day
     *
     * @example
     * const d = new SaneDate();
     * if( d.getWeekDay() == 5 ){
     *   alert(`Thank god it's ${d.getWeekday(null, true)}!`);
     * }
     */
    getWeekDay(startingWith?: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday", asName?: boolean): number | string;
    /**
     * Returns the date's current timezone, like it would occur in an ISO string ("Z", "+06:00", "-02:30").
     *
     * If you need the raw offset, use the vanilla date's getTimezoneOffset() method.
     *
     * @returns {string} - the timezone string
     *
     * @example
     * const d = new SaneDate()
     * d.getTimezone()
     * //=> "+09:30"
     */
    getTimezone(): string;
    /**
     * Returns the representation of the date's current date parts (year, month, day) as an ISO string.
     *
     * A difference to the vanilla implementation is that this method respects UTC mode and does not always
     * coerce the date to UTC automatically. So, this will return a local ISO representation if not in UTC mode
     * and the UTC representation in UTC mode.
     *
     * @returns {string} date ISO string of the format "2016-04-07"
     *
     * @example
     * const d = new SaneDate();
     * thatDatePicker.setValue(d.getIsoDateString());
     */
    getIsoDateString(): string;
    /**
     * Returns the representation of the date's current time parts (hours, minutes, seconds, milliseconds)
     * as an ISO string.
     *
     * A difference to the vanilla implementation is that this method respects UTC mode and does not always
     * coerce the date to UTC automatically. So, this will return a local ISO representation (optionally with
     * timezone information in relation to UTC) if not in UTC mode and the UTC representation in UTC mode.
     *
     * @param {boolean} [withTimezone=true] - defines if the ISO string should end with timezone information,
     *   such as "Z" or "+02:00"
     * @returns {string} time ISO string of the format "12:59:00.123Z"
     *
     * @example
     * const d = new SaneDate();
     * thatDatePicker.setValue(`2023-12-12T${d.getIsoTimeString()}`);
     */
    getIsoTimeString(withTimezone?: boolean): string;
    /**
     * Returns the date as an ISO string.
     *
     * A difference to the vanilla implementation is that this method respects UTC mode and does not always
     * coerce the date to UTC automatically. So, this will return a local ISO representation (optionally with
     * timezone information in relation to UTC) if not in UTC mode and the UTC representation in UTC mode.
     *
     * @param {boolean} [withSeparator=true] - defines if date and time should be separated with a "T"
     * @param {boolean} [withTimezone=true] - defines if the ISO string should end with timezone information,
     *   such as "Z" or "+02:00"
     * @returns {string} ISO string of the format "2016-04-07T13:37:00.222Z"
     *
     * @example
     * const d = new SaneDate();
     * thatDateTimePicker.setValue(d.getIsoString());
     */
    getIsoString(withSeparator?: boolean, withTimezone?: boolean): string;
    /**
     * Returns a formatted string, representing the date in a verbose, non-technical or custom way.
     *
     * Under the hood, this uses Intl.DateTimeFormat, which is widely supported and convenient to use
     * for most widely used locales.
     *
     * The "definition" may be a format shortcut ("full", "long", "medium" or "short") for "dateStyle"
     * (and "timeStyle" if the "type" is "datetime") or a format string, for a custom format, using these tokens:
     *
     * YY      18         two-digit year;
     * YYYY    2018       four-digit year;
     * M       1-12       the month, beginning at 1;
     * MM      01-12      the month, 2-digits;
     * D       1-31       the day of the month;
     * DD      01-31      the day of the month, 2-digits;
     * H       0-23       the hour;
     * HH      00-23      the hour, 2-digits;
     * h       1-12       the hour, 12-hour clock;
     * hh      01-12      the hour, 12-hour clock, 2-digits;
     * m       0-59       the minute;
     * mm      00-59      the minute, 2-digits;
     * s       0-59       the second;
     * ss      00-59      the second, 2-digits;
     * SSS     000-999    the millisecond, 3-digits;
     * Z       +05:00     the offset from UTC, ±HH:mm;
     * ZZ      +0500      the offset from UTC, ±HHmm;
     * A       AM PM;
     * a       am pm;
     *
     * Using these, you could create your own ISO string like this:
     * "YYYY-MM-DDTHH:mm:ss.SSSZ"
     *
     * If you use "full", "long", "medium" or "short" instead, you'll use the DateTimeFormatters built-in, preset
     * format styles for localized dates, based on the given locale(s).
     *
     * @param {?"full"|"long"|"medium"|"short"|"none"|string} [definition='long'] - either a preset style to quickly
     *   define a format style, by setting shortcuts for dateStyle and timeStyle (if type is "datetime"),
     *   set to "none" or nullish value to skip formatting;
     *   alternatively, define this as a format string to use a custom format
     * @param {string|Array.<string>} [locale='en-US'] - locale to use for date format and text generation,
     *   use an array to define fallback; always falls back to "en-US" if nothing else works
     * @param {"datetime"|"date"|"time"} [type='datetime'] - defines which parts should be rendered
     * @param {?DateTimeFormatOptions} [options=null] - options to pass to the Intl.DateTimeFormat constructor;
     *   is applied last, so should override anything defined before
     * @returns {string} - the formatted date/time string
     *
     * @see format
     * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
     * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#style_shortcuts
     * @example
     * const d = new SaneDate();
     * d.format('de-DE', 'long', 'datetime', {timeZone : 'UTC'})
     * //=> '12. Dezember 2023 um 02:00:00 UTC'
     * d.format('YYYY-MM-DDTHH:mm:ss.SSSZ')
     * //=> '2023-12-12T02:00:00'
     */
    format(definition?: ("full" | null) | "long" | "medium" | "short" | "none" | string, locale?: string | Array<string>, type?: "datetime" | "date" | "time", options?: DateTimeFormatOptions | null): string;
    /**
     * Return the current original JavaScript date object wrapped by SaneDate.
     * Use this to do special things.
     *
     * @returns {Date} the original JavaScript date object
     *
     * @example
     * const d = new SaneDate();
     * const timezoneOffset = d.getVanillaDate().getTimezoneOffset();
     */
    getVanillaDate(): Date;
    /**
     * Compares the date to another date in terms of placement on the time axis.
     *
     * Returns a classical comparator value (-1/0/1), being -1 if the date is earlier than the parameter.
     * Normally checks date and time. Set "type" to "date" to only check date.
     *
     * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - anything compatible to
     *   the SaneDate constructor or a SaneDate instance
     * @param {"datetime"|"date"} [type='datetime'] - defines if time should be considered
     * @param {boolean} [withMilliseconds=true] - defines if milliseconds should be considered if type is "datetime"
     * @returns {number} -1 if this date is smaller/earlier, 0 if identical, 1 if this date is bigger/later
     * @throws {Error} if compare date is not usable
     *
     * @example
     * const d = new SaneDate();
     * if( d.compareTo('2016-04-07', 'date') === 0 ){
     *   alert('congratulations, that\'s the same date!');
     * }
     */
    compareTo(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: "datetime" | "date", withMilliseconds?: boolean): number;
    /**
     * Returns if the SaneDate is earlier on the time axis than the comparison value.
     *
     * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - anything compatible to the
     *   SaneDate constructor or a SaneDate instance
     * @param {"datetime"|"date"} [type='datetime'] - defines if time should be considered
     * @param {boolean} [withMilliseconds=true] - defines if milliseconds should be considered if type is "datetime"
     * @returns {boolean} true if SaneDate is earlier than compare value
     * @throws {Error} if compare date is not usable
     *
     * @example
     * const now = new SaneDate();
     * const theFuture = now.clone().forward({days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5});
     * now.isBefore(theFuture)
     * //=> true
     * theFuture.isBefore(now)
     * //=> false
     */
    isBefore(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: "datetime" | "date", withMilliseconds?: boolean): boolean;
    /**
     * Returns if the SaneDate is later on the time axis than the comparison value.
     *
     * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - anything compatible to the
     *   SaneDate constructor or a SaneDate instance
     * @param {"datetime"|"date"} [type='datetime'] - defines if time should be considered
     * @param {boolean} [withMilliseconds=true] - defines if milliseconds should be considered if type is "datetime"
     * @returns {boolean} true if SaneDate is later than compare value
     * @throws {Error} if compare date is not usable
     *
     * @example
     * const now = new SaneDate();
     * const theFuture = now.clone().forward({days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5});
     * now.isAfter(theFuture)
     * //=> false
     * theFuture.isAfter(now)
     * //=> true
     */
    isAfter(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: "datetime" | "date", withMilliseconds?: boolean): boolean;
    /**
     * Returns if the SaneDate is at the same time as the comparison value.
     *
     * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - anything compatible to the
     *   SaneDate constructor or a SaneDate instance
     * @param {"datetime"|"date"} [type='datetime'] - defines if time should be considered
     * @param {boolean} [withMilliseconds=true] - defines if milliseconds should be considered if type is "datetime"
     * @returns {boolean} true if SaneDate is at the same time as the compare value
     * @throws {Error} if compare date is not usable
     *
     * @example
     * const now = new SaneDate();
     * const theFuture = now.clone();
     * now.isSame(theFuture)
     * //=> true
     * theFuture.forward({days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5});
     * theFuture.isSame(now)
     * //=> false
     */
    isSame(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: "datetime" | "date", withMilliseconds?: boolean): boolean;
    /**
     * Move the date a defined offset to the past or the future.
     *
     * @param {"years"|"months"|"days"|"hours"|"minutes"|"seconds"|"milliseconds"|TypeDef_TimeOffset} part - the name
     *   of the date part to change, or a dictionary of part/amount pairs ({hours : -1, seconds : 30})
     * @param {number} [amount=0] - negative or positive integer defining the offset from the current date
     * @returns {SaneDate} the SaneDate instance
     * @throws {Error} on invalid part name
     *
     * @example
     * let d = new SaneDate();
     * d = d.move('years', 10).move('milliseconds', -1);
     */
    move(part: "years" | "months" | "days" | "hours" | "minutes" | "seconds" | "milliseconds" | TypeDef_TimeOffset, amount?: number): SaneDate;
    /**
     * Moves the date's time forward a certain offset.
     *
     * @param {"years"|"months"|"days"|"hours"|"minutes"|"seconds"|"milliseconds"|TypeDef_TimeOffset} part - the name
     *   of the date part to change or a dictionary of part/amount pairs ({hours : 1, seconds : 30})
     * @param {number} [amount=0] - integer defining the positive offset from the current date,
     *   a negative value is treated as an error
     * @returns {SaneDate} the SaneDate instance
     * @throws {Error} on invalid part name or negative amount
     *
     * @example
     * let d = new SaneDate();
     * d = d.forward('hours', 8);
     */
    forward(part: "years" | "months" | "days" | "hours" | "minutes" | "seconds" | "milliseconds" | TypeDef_TimeOffset, amount?: number): SaneDate;
    /**
     * Moves the date's time backward a certain offset.
     *
     * @param {"years"|"months"|"days"|"hours"|"minutes"|"seconds"|"milliseconds"|TypeDef_TimeOffset} part - the name
     *   of the date part to change or a dictionary of part/amount pairs ({hours : 1, seconds : 30})
     * @param {number} [amount=0] - integer defining the negative offset from the current date,
     *   a negative value is treated as an error
     * @returns {SaneDate} the SaneDate instance
     * @throws {Error} on invalid part name or negative amount
     *
     * @example
     * let d = new SaneDate();
     * d = d.backward('years', 1000);
     */
    backward(part: "years" | "months" | "days" | "hours" | "minutes" | "seconds" | "milliseconds" | TypeDef_TimeOffset, amount?: number): SaneDate;
    /**
     * Calculates a time delta between the SaneDate and a comparison value.
     *
     * The result is a plain object with the delta's units up to the defined "largestUnit". All values are integers.
     * The largest unit is days, since above neither months nor years are calculable via a fixed divisor and therefore
     * useless (since months vary from 28 to 31 days and years vary between 365 and 366 days, so both are not a fixed
     * unit).
     *
     * By default, the order does not matter, and only the absolute value is used, but you can change this
     * through the parameter "relative", which by setting this to true, will include "-", if the comparison value
     * is in the future.
     *
     * @param {Date|SaneDate|TypeDef_DateLike|string|number} initialValueOrSaneDate - anything compatible to the
     *   SaneDate constructor or a SaneDate instance
     * @param {string} [largestUnit='days'] - the largest time unit to differentiate in the result
     * @param {boolean} [relative=false] - if true, returns negative values if first parameter is later than this date
     *   (this adheres to the order defined by compareTo)
     * @returns {TypeDef_TimeDelta} time delta object in the format
     *   {days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5} (keys depending on "largestUnit")
     * @throws {Error} on unknown "largestUnit" or incompatible comparison value
     *
     * @see compareTo
     * @example
     * const now = new SaneDate();
     * const theFuture = now.clone().forward({days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5});
     * now.getDelta(theFuture)
     * //=> {days : 1, hours : 2, minutes : 3, seconds : 4, milliseconds : 5}
     * now.getDelta(theFuture, 'hours', true)
     * //=> {hours : -26, minutes : -3, seconds : -4, milliseconds : -5}
     */
    getDelta(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, largestUnit?: string, relative?: boolean): TypeDef_TimeDelta;
    /**
     * Returns a copy of the current SaneDate.
     * Can be very handy for creating dates based on another with an offset.
     * Keeps UTC mode.
     *
     * @returns {SaneDate} copy of current SaneDate instance
     *
     * @example
     * const d = new SaneDate();
     * const theFuture = d.clone().forward('hours', 8);
     **/
    clone(): SaneDate;
    /**
     * Adds leading zeroes to values, which are not yet of a defined expected length.
     *
     * @param {string|number} value - the value to pad
     * @param {number} [digitCount=2] - the number of digits, the result has to have at least
     * @returns {string} the padded value
     *
     * @private
     * @example
     * this.#padWithZero(1, 4)
     * //=> '0001'
     */
    private #padWithZero;
    /**
     * Tries to parse an ISO string (or at least, something resembling an ISO string) into a date.
     *
     * The basic idea of this method is that it is supposed to be fairly forgiving, as long as the info is there,
     * even in a little wonky notation, this should result in a successfully created SaneDate.
     *
     * @param {string} isoString - something resembling an ISO string, that we can create a date from
     * @returns {Date} the date created from the given ISO string
     * @throws {Error} if isoString is not usable
     *
     * @private
     * @example
     * this.#parseIsoString('2018-02-28T13:37:00')
     * this.#parseIsoString('1-2-3 4:5:6.7')
     */
    private #parseIsoString;
    /**
     * Tries to change a part of the date and makes sure that this change does not trigger automagic and only
     * leads to exactly the change we wanted to do and nothing else.
     *
     * @param {"year"|"month"|"date"|"hours"|"minutes"|"seconds"|"milliseconds"} part - the date part to change
     * @param {number} value - the new value to set
     * @returns {SaneDate} the SaneDate instance
     *
     * @private
     */
    private #tryDatePartChange;
}
export { SaneDate };
//# sourceMappingURL=dates.d.ts.map