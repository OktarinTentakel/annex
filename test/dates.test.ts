import type {ExecutionContext} from 'ava';
import type {Clock} from '@sinonjs/fake-timers';
import type {TypeDef_DateLike, TypeDef_TimeDelta, TypeDef_TimeOffset} from '#annex/dates.js';

import test from 'ava';
import FakeTimers from '@sinonjs/fake-timers';

// in the order of the module and its tests
import {
	format,
	SaneDate,
} from '#annex/dates.js';



// the tests run in Australia/Darwin (+09:30 all year, see package.json), so local times differ from UTC; a worker
// thread cannot switch its local time zone, so daylight saving time is checked outside the suite
const LAUNCH:Date = new Date('2016-02-28T18:35:06.700Z');



// runs the closure as if now were the given moment
function atMoment<T>(isoString:string, closure:() => T):T {
	const clock:Clock = FakeTimers.withGlobal(globalThis).install({
		now : new Date(isoString),
		toFake : ['Date'],
	});

	try {
		return closure();
	} finally {
		clock.uninstall();
	}
}



// a SaneDate in UTC mode
function createUtcDate(isoString:string):SaneDate {
	return new SaneDate(isoString, null, null, null, null, null, null, true);
}



test('format', (ava:ExecutionContext):void => {
	// preset styles, localized, in local time unless the options name a time zone
	ava.is(format(LAUNCH, 'short', 'de-DE'), '29.02.16, 04:05');
	ava.is(format(LAUNCH), 'February 29, 2016 at 4:05:06 AM GMT+9:30');
	ava.is(format(LAUNCH, 'long', null, 'date'), 'February 29, 2016');
	ava.is(format(LAUNCH, 'short', 'en-US', 'time'), '4:05 AM');
	ava.is(
		format(LAUNCH, 'full', 'xx-XX', 'datetime', {timeZone : 'Europe/Berlin'}),
		'Sunday, February 28, 2016 at 7:35:06 PM Central European Standard Time'
	);
	ava.is(format(LAUNCH, 'long', 'de-DE', 'datetime', {timeZone : 'UTC'}), '28. Februar 2016 um 18:35:06 UTC');
	ava.is(format(LAUNCH, 'long', ['xx-XX', 'de-DE'], 'date'), '29. Februar 2016');

	// "none" or no definition: the options alone
	ava.is(format(LAUNCH, 'none'), '2/29/2016');
	ava.is(format(LAUNCH, null, 'de-DE', null, {month : 'long', timeZone : 'UTC'}), 'Februar');

	// a format of your own, in local time
	ava.is(format(LAUNCH, 'YYYY-MM-DDTHH:mm:ss.SSSZ'), '2016-02-29T04:05:06.700+09:30');
	ava.is(format(LAUNCH, 'YYMDHms'), '16229456');
	ava.is(format(LAUNCH, 'ZZ'), '+0930');
	ava.is(format(new Date('2016-02-28T00:59:06+09:30'), 'h:mm A'), '12:59 AM');
	ava.is(format(new Date('2016-02-28T01:59:06+09:30'), 'h:mm A'), '1:59 AM');
	ava.is(format(new Date('2016-02-28T12:59:06+09:30'), 'h:mm:ssa'), '12:59:06pm');
	ava.is(format(new Date('2016-02-28T13:59:06+09:30'), 'hh:mm:ssa'), '01:59:06pm');

	// a format of your own in the options' time zone, with that zone's offset at that moment
	ava.is(
		format(LAUNCH, 'YYYY-MM-DDTHH:mm:ss.SSSZ', null, null, {timeZone : 'Australia/Darwin'}),
		'2016-02-29T04:05:06.700+09:30'
	);
	ava.is(format(LAUNCH, 'YYMDHms', 'en-GB', 'date', {timeZone : 'Europe/Berlin'}), '1622819356');
	ava.is(format(LAUNCH, 'HH:mm Z', null, null, {timeZone : 'Europe/Berlin'}), '19:35 +01:00');
	ava.is(
		format(new Date('2016-07-01T12:00:00Z'), 'HH:mm Z', null, null, {timeZone : 'Europe/Berlin'}),
		'14:00 +02:00'
	);
	ava.is(format(LAUNCH, 'HH:mm Z', null, null, {timeZone : 'America/St_Johns'}), '15:05 -03:30');
	ava.is(format(LAUNCH, 'HH:mmZ ZZ', null, null, {timeZone : 'UTC'}), '18:35+00:00 +0000');

	// literal text: letters that are no token stay, text in brackets stays as written
	ava.is(format(LAUNCH, 'D.M.YYYY [at] h:mm a', null, null, {timeZone : 'UTC'}), '28.2.2016 at 6:35 pm');
	ava.is(format(LAUNCH, '[Day] D, [Month] M', null, null, {timeZone : 'UTC'}), 'Day 28, Month 2');
	ava.is(format(LAUNCH, 'YYYY-MM-DD[T]HH', null, null, {timeZone : 'UTC'}), '2016-02-28T18');
	ava.is(format(LAUNCH, 'week: none', null, null, {timeZone : 'UTC'}), 'week: none');

	// years with fewer than four digits
	ava.is(format(new SaneDate(5, 1, 1, 0, 0, 0, 0, true).getVanillaDate(), 'YYYY YY', null, null, {timeZone : 'UTC'}), '0005 05');

	ava.is(
		format(new SaneDate(0, 6, 15, 12, 0, 0, 0, true).getVanillaDate(), 'YYYY-MM-DD HH:mm Z', null, null, {
			timeZone : 'Europe/Berlin',
		}),
		'0000-06-15 12:53 +00:53'
	);
	ava.is(
		format(new SaneDate(0, 1, 1, 0, 10, 0, 0, true).getVanillaDate(), 'YYYY YY', null, null, {
			timeZone : 'America/New_York',
		}),
		'-0001 01'
	);

	// what cannot be formatted
	ava.throws(():void => {
		format(new Date('nonsense'));
	}, {message : 'Dates:format | date is no valid Date'});
	ava.throws(():void => {
		// @ts-expect-error: a string is no Date
		format('2016-02-28');
	}, {message : 'Dates:format | date is no valid Date'});
	ava.throws(():void => {
		// @ts-expect-error: "week" is no type
		format(LAUNCH, 'short', 'en-US', 'week');
	}, {message : 'Dates:format | type must be one of datetime, date, time'});
	ava.throws(():void => {
		format(LAUNCH, 'short', 'x');
	}, {instanceOf : RangeError});
});



test('SaneDate', (ava:ExecutionContext):void => {
	// from forgiving ISO strings, local time without an offset
	const firstDate:SaneDate = new SaneDate('1-2-3 4:5:6.7');
	ava.is(firstDate.year, 1);
	ava.is(firstDate.month, 2);
	ava.is(firstDate.date, 3);
	ava.is(firstDate.hours, 4);
	ava.is(firstDate.milliseconds, 700);
	ava.is(new SaneDate('2016-2-3 4:5:6.7').getIsoString(), '2016-02-03T04:05:06.700+09:30');
	ava.is(new SaneDate('2016-4-7').getIsoString(), '2016-04-07T00:00:00+09:30');
	ava.is(new SaneDate('2016-04-07 13:37:00,123456').getIsoString(), '2016-04-07T13:37:00.123+09:30');

	// with "Z" or an offset: that moment, shown in the SaneDate's mode
	ava.is(createUtcDate('2020-01-01T10:00:00Z').getIsoString(), '2020-01-01T10:00:00Z');
	ava.is(createUtcDate('2020-01-01T10:00:00+00:00').getIsoString(), '2020-01-01T10:00:00Z');
	ava.is(createUtcDate('2020-01-01T10:00:00+05:30').getIsoString(), '2020-01-01T04:30:00Z');
	ava.is(createUtcDate('2020-01-01T10:00:00+0530').getIsoString(), '2020-01-01T04:30:00Z');
	ava.is(createUtcDate('2020-01-01T10:00:00-02').getIsoString(), '2020-01-01T12:00:00Z');
	ava.is(new SaneDate('2020-01-01T10:00:00Z').getIsoString(), '2020-01-01T19:30:00+09:30');

	// from an object with an ISO string method
	const
		dateLike:TypeDef_DateLike = {toIsoString():string { return '1999T23-2'; }},
		fromDateLike:SaneDate = new SaneDate(dateLike)
	;
	ava.is(fromDateLike.year, 1999);
	ava.is(fromDateLike.month, 1);
	ava.is(fromDateLike.hours, 10);
	ava.is(fromDateLike.minutes, 30);
	ava.is(fromDateLike.seconds, 0);
	ava.is(fromDateLike.getTimezone(), '+09:30');
	ava.is(fromDateLike.getVanillaDate().getTimezoneOffset(), -570);
	fromDateLike.utc = true;
	ava.is(fromDateLike.hours, 1);
	ava.is(fromDateLike.minutes, 0);
	ava.is(fromDateLike.getTimezone(), 'Z');
	ava.is(new SaneDate(new Date('2016-04-07T00:00:00Z')).getIsoString(), '2016-04-07T09:30:00+09:30');

	// parsing does not depend on the current day
	ava.is(atMoment('2026-01-31T12:00:00', ():string => new SaneDate('2016-02-15').getIsoDateString()), '2016-02-15');
	ava.is(atMoment('2028-02-29T12:00:00', ():string => new SaneDate('2027-03-01').getIsoDateString()), '2027-03-01');

	// from a timestamp, or now
	ava.is(new SaneDate(0).getIsoString(), '1970-01-01T09:30:00+09:30');
	ava.is(atMoment('2016-04-07T13:37:00Z', ():string => createUtcDate(null as unknown as string).getIsoString()), '2016-04-07T13:37:00Z');

	// from parts, which replace those of the initial value, all at once
	const
		releaseDay:SaneDate = new SaneDate('2018-02-28 13:37:00'),
		fromParts:SaneDate = new SaneDate(releaseDay, 7, 30, null, 38)
	;
	ava.is(fromParts.month, 7);
	ava.is(fromParts.date, 30);
	ava.is(fromParts.hours, 13);
	ava.is(fromParts.minutes, 38);
	ava.is(new SaneDate(new Date(2016, 0, 31), 2, 15).getIsoDateString(), '2016-02-15');
	const onlyMilliseconds:SaneDate = new SaneDate(null, null, null, null, null, null, 999);
	ava.is(onlyMilliseconds.year, 1970);
	ava.is(onlyMilliseconds.seconds, 0);
	ava.is(onlyMilliseconds.milliseconds, 999);
	ava.is(new SaneDate(2016, 4, 7).getIsoString(), '2016-04-07T00:00:00+09:30');
	ava.is(new SaneDate(2016, 4, 7, 13, 0, 0, 0, true).getIsoString(), '2016-04-07T13:00:00Z');

	// the initial value is copied, never shared
	const original:Date = new Date('2016-04-07T00:00:00Z');
	new SaneDate(original).forward('days', 1);
	ava.is(original.toISOString(), '2016-04-07T00:00:00.000Z');
	new SaneDate(releaseDay).forward('days', 1);
	ava.is(releaseDay.getIsoString(), '2018-02-28T13:37:00+09:30');

	// what cannot be created
	ava.throws(():void => {
		new SaneDate(2016, 13, 33, 13, 37, 0, 999);
	}, {message : 'Dates:SaneDate.constructor | month must be an integer from 1 to 12, is 13'});
	ava.throws(():void => {
		new SaneDate(2016, 2, 30);
	}, {message : 'Dates:SaneDate.constructor | the parts give no existing date'});
	ava.throws(():void => {
		new SaneDate('hello');
	}, {message : 'Dates:SaneDate.constructor | "hello" is no usable ISO string'});
	ava.throws(():void => {
		new SaneDate('2016-02-30');
	}, {message : 'Dates:SaneDate.constructor | "2016-02-30" is no usable ISO string'});
	ava.throws(():void => {
		new SaneDate(new Date('nonsense'));
	}, {message : 'Dates:SaneDate.constructor | initial value is no usable date'});
	ava.throws(():void => {
		// @ts-expect-error: a plain object without ISO string method is no date
		new SaneDate({year : 2016});
	}, {message : 'Dates:SaneDate.constructor | initial value is no usable date'});
	ava.throws(():void => {
		new SaneDate(new Date('+010000-01-01T00:00:00Z'), null, null, null, null, null, null, true);
	}, {message : 'Dates:SaneDate.constructor | year must be from 0 to 9999, is 10000'});

	// parts as properties, refusing every change that would end up elsewhere
	const date:SaneDate = new SaneDate('1-2-3 4:5:6.7');
	ava.throws(():void => {
		date.date = 32;
	}, {message : 'Dates:SaneDate.date | date must be an integer from 1 to 31, is 32'});
	ava.throws(():void => {
		date.year = 10001;
	}, {message : 'Dates:SaneDate.year | year must be an integer from 0 to 9999, is 10001'});
	ava.throws(():void => {
		date.hours = 12.7;
	}, {message : 'Dates:SaneDate.hours | hours must be an integer from 0 to 23, is 12.7'});
	ava.throws(():void => {
		// @ts-expect-error: a string is no year
		date.year = '2001';
	}, {message : 'Dates:SaneDate.year | year must be an integer from 0 to 9999, is 2001'});
	date.year = 2012;
	date.date = 29;
	ava.throws(():void => {
		date.year = 2013;
	}, {message : 'Dates:SaneDate.year | the change to 2013 gives no existing date'});
	ava.notThrows(():void => {
		date.year = 2016;
	});
	ava.is(date.year, 2016);
	ava.is(date.date, 29);

	// moves: calendar units keep the time of day, smaller ones count elapsed time
	date.forward('days', 3);
	date.backward('hours', 12);
	date.move('seconds', -30);
	ava.is(date.getIsoDateString(), '2016-03-02');
	ava.is(date.getIsoTimeString(), '16:04:36.700+09:30');
	ava.is(date.getIsoTimeString(false), '16:04:36.700');
	ava.is(date.getIsoString(), '2016-03-02T16:04:36.700+09:30');
	ava.is(date.getIsoString(false, false), '2016-03-02 16:04:36.700');
	const offsets:TypeDef_TimeOffset = {days : -2, hours : -12, seconds : 30, milliseconds : 300};
	date.move(offsets);
	ava.is(date.getIsoString(), '2016-02-29T04:05:07+09:30');
	ava.deepEqual(offsets, {days : -2, hours : -12, seconds : 30, milliseconds : 300});

	// forward and backward with amounts by unit, leaving the passed amounts as they are
	const forwardOffsets:TypeDef_TimeOffset = {days : 1, hours : 8};
	ava.is(createUtcDate('2016-04-07T22:00:00Z').forward(forwardOffsets).getIsoString(), '2016-04-09T06:00:00Z');
	ava.is(createUtcDate('2016-04-07T22:00:00Z').backward(forwardOffsets).getIsoString(), '2016-04-06T14:00:00Z');
	ava.deepEqual(forwardOffsets, {days : 1, hours : 8});

	// months and years end on the last day of a shorter month, unless allowed to overflow
	ava.is(createUtcDate('2016-01-31T10:00:00Z').move('months', 1).getIsoString(), '2016-02-29T10:00:00Z');
	ava.is(createUtcDate('2016-01-31T10:00:00Z').move('months', 1, true).getIsoString(), '2016-03-02T10:00:00Z');
	ava.is(createUtcDate('2016-02-29T10:00:00Z').forward('years', 1).getIsoDateString(), '2017-02-28');
	ava.is(createUtcDate('2016-02-29T10:00:00Z').forward('years', 1, true).getIsoDateString(), '2017-03-01');
	ava.is(createUtcDate('2016-03-31T10:00:00Z').backward('months', 13).getIsoDateString(), '2015-02-28');
	ava.is(createUtcDate('2016-01-31T10:00:00Z').move({months : 1, days : 1}).getIsoDateString(), '2016-03-01');
	ava.is(createUtcDate('2016-01-01T10:00:00Z').move('days', 100).getIsoDateString(), '2016-04-10');

	// what cannot be moved leaves the date as it was
	ava.throws(():void => {
		date.move({
			days : 1,
			hours : 1,
			seconds : 1,
			// @ts-expect-error: "weeks" is no unit
			weeks : 1,
		});
	}, {message : 'Dates:SaneDate.move | unit must be one of years, months, days, hours, minutes, seconds, milliseconds, is "weeks"'});
	ava.throws(():void => {
		date.move('days', 1.5);
	}, {message : 'Dates:SaneDate.move | amount of days must be an integer'});
	ava.throws(():void => {
		date.forward('milliseconds', -1);
	}, {message : 'Dates:SaneDate.forward | amounts must be >= 0'});
	ava.throws(():void => {
		date.backward('milliseconds', -1);
	}, {message : 'Dates:SaneDate.backward | amounts must be >= 0'});
	ava.throws(():void => {
		createUtcDate('9999-12-31T00:00:00Z').forward('days', 1);
	}, {message : 'Dates:SaneDate.move | year must be from 0 to 9999, is 10000'});
	ava.is(date.milliseconds, 0);
	ava.is(date.seconds, 7);
	date.backward('milliseconds', 300);
	ava.is(date.milliseconds, 700);
	ava.is(date.seconds, 6);

	// UTC mode shows the same moment in UTC
	ava.false(date.utc);
	date.utc = true;
	ava.true(date.utc);
	date.utc = false;
	ava.false(date.utc);
	date.utc = true;
	ava.is(date.getIsoString(), '2016-02-28T18:35:06.700Z');

	// unless that moment's year in UTC lies outside the range
	const firstMorning:SaneDate = new SaneDate('0000-01-01T05:00:00');
	ava.throws(():void => {
		firstMorning.utc = true;
	}, {message : 'Dates:SaneDate.utc | year must be from 0 to 9999, is -1'});
	ava.false(firstMorning.utc);

	// days of the week
	ava.is(releaseDay.getWeekDay(), 3);
	ava.is(releaseDay.getWeekDay('sunday'), 4);
	ava.is(releaseDay.getWeekDay('friday'), 6);
	ava.is(releaseDay.getWeekDay(null), 3);
	ava.is(releaseDay.getWeekDayName(), 'wednesday');
	ava.throws(():void => {
		// @ts-expect-error: "someday" is no week day
		releaseDay.getWeekDay('someday');
	}, {message : 'Dates:SaneDate.getWeekDay | unknown week day "someday"'});

	// comparisons by moment, or by date in the SaneDate's mode
	const april7th:SaneDate = new SaneDate('2016-4-7');
	ava.is(date.compareTo(releaseDay), -1);
	ava.true(date.isBefore(releaseDay));
	ava.false(date.isAfter(releaseDay));
	ava.false(date.isSame(releaseDay));
	date.year = 2018;
	ava.is(date.compareTo(releaseDay, 'date'), 0);
	ava.true(date.isSame(releaseDay, 'date'));
	ava.false(date.isBefore(releaseDay, 'date'));
	ava.false(date.isAfter(releaseDay, 'date'));
	date.year = 2016;
	ava.is(releaseDay.compareTo(april7th), 1);
	ava.true(releaseDay.isAfter(april7th));
	ava.false(releaseDay.isBefore(april7th));
	ava.false(releaseDay.isSame(april7th));
	ava.is(april7th.compareTo(new SaneDate(2016, 4, 7)), 0);
	ava.true(april7th.isSame(new SaneDate(2016, 4, 7)));
	ava.true(april7th.isSame('2016-04-07T00:00:00+09:30'));
	ava.true(new SaneDate('2016-03-01T05:00:00').isSame('2016-03-01T12:00:00', 'date'));
	ava.throws(():void => {
		// @ts-expect-error: "month" is no comparison type
		april7th.compareTo(releaseDay, 'month');
	}, {message : 'Dates:SaneDate.compareTo | type must be "datetime" or "date"'});

	// copies stay apart from their original, in the same mode
	const copy:SaneDate = date.clone();
	ava.is(date.compareTo(copy), 0);
	ava.true(date.isSame(copy));
	copy.milliseconds += 1;
	ava.is(date.compareTo(copy), -1);
	ava.is(date.compareTo(copy, 'datetime', false), 0);
	ava.true(date.isSame(copy, null, false));
	ava.false(date.isBefore(copy, 'date', true));
	ava.false(date.isAfter(copy, null, false));
	ava.true(copy.utc);
	ava.is(date.milliseconds, 700);

	// time spans
	const deltaInDays:TypeDef_TimeDelta = releaseDay.getDelta(date);
	ava.deepEqual(deltaInDays, {days : 730, hours : 9, minutes : 31, seconds : 53, milliseconds : 300});
	ava.deepEqual(
		date.getDelta(releaseDay, 'hours', true),
		{hours : -(730 * 24 + 9), minutes : -31, seconds : -53, milliseconds : -300}
	);
	ava.deepEqual(
		date.getDelta(releaseDay, 'seconds'),
		{seconds : 730 * 24 * 60 * 60 + 9 * 60 * 60 + 31 * 60 + 53, milliseconds : 300}
	);
	ava.deepEqual(date.getDelta(copy, 'minutes'), {minutes : 0, seconds : 0, milliseconds : 1});
	ava.deepEqual(date.getDelta(copy, 'milliseconds'), {milliseconds : 1});
	ava.throws(():void => {
		// @ts-expect-error: weeks are no unit of a delta
		date.getDelta(copy, 'weeks');
	}, {message : 'Dates:SaneDate.getDelta | largest unit must be one of days, hours, minutes, seconds, milliseconds'});

	// formats in the SaneDate's mode, leaving the passed options as they are
	ava.is(date.format('short', 'de-DE'), '28.02.16, 18:35');
	ava.is(date.format(), 'February 28, 2016 at 6:35:06 PM UTC');
	ava.is(date.format('long', null, 'date'), 'February 28, 2016');
	ava.is(
		date.format('full', 'xx-XX', 'datetime', {timeZone : 'Europe/Berlin'}),
		'Sunday, February 28, 2016 at 7:35:06 PM Central European Standard Time'
	);
	ava.is(date.format('long', 'de-DE', 'datetime', {timeZone : 'UTC'}), '28. Februar 2016 um 18:35:06 UTC');
	ava.is(date.format('YYYY-MM-DDTHH:mm:ss.SSSZ'), '2016-02-28T18:35:06.700+00:00');
	ava.is(
		date.format('YYYY-MM-DDTHH:mm:ss.SSSZ', null, null, {timeZone : 'Australia/Darwin'}),
		'2016-02-29T04:05:06.700+09:30'
	);
	ava.is(date.format('YYMDHms', 'en-GB', 'date', {timeZone : 'Europe/Berlin'}), '1622819356');
	const formatOptions:Intl.DateTimeFormatOptions = {};
	date.format('short', null, null, formatOptions);
	ava.deepEqual(formatOptions, {});

	// the vanilla Date is a copy, JSON an ISO string
	date.getVanillaDate().setFullYear(2000);
	ava.is(date.year, 2016);
	ava.is(JSON.stringify({launch : date}), '{"launch":"2016-02-28T18:35:06.700Z"}');
	ava.deepEqual(Object.keys(date), []);
});
