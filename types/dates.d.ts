// generated from source/dates.js by `make build`, edit the doc blocks there, never this file
/**
 * ~DATES~
 *
 * Dates formatted for people, and SaneDate, a date that refuses to roll over silently: it reads and writes ISO
 * strings, works in local time or UTC, moves by calendar units and throws instead of guessing.
 *
 * @file
 **/
/**
 * Options for `Intl.DateTimeFormat`, as `format` passes them on.
 *
 *
 * @memberof Dates
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#options
 **/
export type TypeDef_DateTimeFormatOptions = Intl.DateTimeFormatOptions;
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
export declare function format(date: Date, definition?: ("full" | "long" | "medium" | "short" | "none" | string) | null, locale?: (string | Array<string>) | null, type?: ("datetime" | "date" | "time") | null, options?: TypeDef_DateTimeFormatOptions | null): string;
/**
 * Returns the ISO string of a date-like object.
 *
 * @returns {string} the ISO string
 *
 * @memberof Dates
 **/
export type TypeDef_DateLikeIsoStringGetter = () => string;
/**
 * Any object that can tell its moment as an ISO string, through one of these methods, as SaneDate accepts it.
 *
 *
 * @property {TypeDef_DateLikeIsoStringGetter} [toISOString] - returns the ISO string, as Date's does
 * @property {TypeDef_DateLikeIsoStringGetter} [toIsoString] - returns the ISO string
 * @property {TypeDef_DateLikeIsoStringGetter} [getISOString] - returns the ISO string
 * @property {TypeDef_DateLikeIsoStringGetter} [getIsoString] - returns the ISO string, as SaneDate's does
 *
 * @memberof Dates
 **/
export type TypeDef_DateLike = {
    /**
     * - returns the ISO string, as Date's does
     */
    toISOString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - returns the ISO string
     */
    toIsoString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - returns the ISO string
     */
    getISOString?: TypeDef_DateLikeIsoStringGetter;
    /**
     * - returns the ISO string, as SaneDate's does
     */
    getIsoString?: TypeDef_DateLikeIsoStringGetter;
};
/**
 * Amounts to move a SaneDate by, per unit; negative amounts move back. Units are applied from years down to
 * milliseconds.
 *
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
export type TypeDef_TimeOffset = {
    /**
     * - whole years
     */
    years?: number | null;
    /**
     * - whole months
     */
    months?: number | null;
    /**
     * - whole days
     */
    days?: number | null;
    /**
     * - whole hours
     */
    hours?: number | null;
    /**
     * - whole minutes
     */
    minutes?: number | null;
    /**
     * - whole seconds
     */
    seconds?: number | null;
    /**
     * - whole milliseconds
     */
    milliseconds?: number | null;
};
/**
 * A time span split into units, as `SaneDate#getDelta` returns it: from its largest unit down to milliseconds, all
 * of them whole numbers; the units above the largest one are missing.
 *
 *
 * @property {number} [days] - whole days of 24 hours
 * @property {number} [hours] - whole hours
 * @property {number} [minutes] - whole minutes
 * @property {number} [seconds] - whole seconds
 * @property {number} [milliseconds] - milliseconds
 *
 * @memberof Dates
 **/
export type TypeDef_TimeDelta = {
    /**
     * - whole days of 24 hours
     */
    days?: number;
    /**
     * - whole hours
     */
    hours?: number;
    /**
     * - whole minutes
     */
    minutes?: number;
    /**
     * - whole seconds
     */
    seconds?: number;
    /**
     * - milliseconds
     */
    milliseconds?: number;
};
/**
 * A unit SaneDate moves by.
 *
 *
 * @memberof Dates
 **/
export type TypeDef_TimeUnit = "years" | "months" | "days" | "hours" | "minutes" | "seconds" | "milliseconds";
/**
 * A day of the week, in English and lower case.
 *
 *
 * @memberof Dates
 **/
export type TypeDef_WeekDayName = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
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
export declare class SaneDate {
    #private;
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
    constructor(initialValueOrYear?: (Date | SaneDate | TypeDef_DateLike | string | number) | null, month?: number | null, date?: number | null, hours?: number | null, minutes?: number | null, seconds?: number | null, milliseconds?: number | null, utc?: boolean | null);
    /**
     * Whether the SaneDate works in UTC instead of local time: its parts, ISO strings and formats speak in this mode.
     * Switching it keeps the moment and changes how it reads; a switch that would read a year outside 0 to 9999 is
     * refused and changes nothing.
     *
     * @type {boolean}
     * @throws {Error} if the year in the new mode is outside 0 to 9999
     **/
    get utc(): boolean;
    set utc(utc: boolean);
    /**
     * The year, 0 to 9999.
     *
     * Setting a year that turns February 29 into a day that does not exist throws.
     *
     * @type {number}
     **/
    get year(): number;
    set year(year: number);
    /**
     * The month, 1 to 12.
     *
     * Setting a month that does not have the current day of the month throws.
     *
     * @type {number}
     **/
    get month(): number;
    set month(month: number);
    /**
     * The day of the month, 1 to 31; for the day of the week, see `getWeekDay`.
     *
     * Setting a day the month does not have throws.
     *
     * @type {number}
     **/
    get date(): number;
    set date(date: number);
    /**
     * The hours, 0 to 23.
     *
     * In local time, setting an hour skipped by a change to daylight saving time throws.
     *
     * @type {number}
     **/
    get hours(): number;
    set hours(hours: number);
    /**
     * The minutes, 0 to 59.
     *
     * @type {number}
     **/
    get minutes(): number;
    set minutes(minutes: number);
    /**
     * The seconds, 0 to 59.
     *
     * @type {number}
     **/
    get seconds(): number;
    set seconds(seconds: number);
    /**
     * The milliseconds, 0 to 999.
     *
     * @type {number}
     **/
    get milliseconds(): number;
    set milliseconds(milliseconds: number);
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
    getWeekDay(startingWith?: TypeDef_WeekDayName | null): number;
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
    getWeekDayName(): TypeDef_WeekDayName;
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
    getTimezone(): string;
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
    getIsoDateString(): string;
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
    getIsoTimeString(withTimezone?: boolean | null): string;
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
    getIsoString(withSeparator?: boolean | null, withTimezone?: boolean | null): string;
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
    toJSON(): string;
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
    format(definition?: ("full" | "long" | "medium" | "short" | "none" | string) | null, locale?: (string | Array<string>) | null, type?: ("datetime" | "date" | "time") | null, options?: TypeDef_DateTimeFormatOptions | null): string;
    /**
     * Returns a copy of the wrapped JavaScript Date, for everything SaneDate does not offer.
     *
     * @returns {Date} a new Date at the same moment
     *
     * @example
     * new SaneDate('2016-04-07T13:37:00Z').getVanillaDate().toISOString();
     * //=> '2016-04-07T13:37:00.000Z'
     **/
    getVanillaDate(): Date;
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
    compareTo(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: ("datetime" | "date") | null, withMilliseconds?: boolean | null): number;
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
    isBefore(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: ("datetime" | "date") | null, withMilliseconds?: boolean | null): boolean;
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
    isAfter(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: ("datetime" | "date") | null, withMilliseconds?: boolean | null): boolean;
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
    isSame(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, type?: ("datetime" | "date") | null, withMilliseconds?: boolean | null): boolean;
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
    move(unitOrOffsets: TypeDef_TimeUnit | TypeDef_TimeOffset, amount?: number | null, allowOverflow?: boolean | null): SaneDate;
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
    forward(unitOrOffsets: TypeDef_TimeUnit | TypeDef_TimeOffset, amount?: number | null, allowOverflow?: boolean | null): SaneDate;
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
    backward(unitOrOffsets: TypeDef_TimeUnit | TypeDef_TimeOffset, amount?: number | null, allowOverflow?: boolean | null): SaneDate;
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
    getDelta(initialValueOrSaneDate: Date | SaneDate | TypeDef_DateLike | string | number, largestUnit?: ("days" | "hours" | "minutes" | "seconds" | "milliseconds") | null, relative?: boolean | null): TypeDef_TimeDelta;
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
    clone(): SaneDate;
}
//# sourceMappingURL=dates.d.ts.map