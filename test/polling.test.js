import test from 'ava';
import FakeTimers from '@sinonjs/fake-timers';

import {
	poll,
	unpoll,
	POLLS
} from '#annex/polling.js';



// Polls run on intervals, and the counts below depend on how they interleave with the steps of each scenario. Real
// timers drift under load, so the window's timers run on a fake clock, which each test advances by hand: every
// interval and timeout fires exactly when it is due. The tests share the module's polls and its default loop, so they
// run one after the other, and "unpoll" picks up where "poll" leaves off.
let clock;

test.before(() => {
	clock = FakeTimers.withGlobal(window).install({
		toFake : ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
	});
});

test.after.always(() => {
	clock.uninstall();
});



test.serial('poll', assert => new Promise(resolve => {
	let
		foo = 0,
		bar = 0,
		firedCounter = 0,
		changedCounter = 0,
		elseCounter = 0,
		elseChangedCounter = 0
	;

	const fooPoll = poll(
		'foo-poll',
		() => {
			return (foo > 0) && (foo < 3);
		},
		changed => {
			firedCounter++;
			if( changed ){
				changedCounter++;
			}
		},
		changed => {
			elseCounter++;
			if( changed ){
				elseChangedCounter++;
			}
		},
		240
	);

	const barPoll = poll(
		'bar-poll',
		() => {
			return foo > 0;
		},
		() => {
			bar++;
			if( foo > 1 ){
				return true;
			}
		},
		null,
		110,
		true
	);

	window.setTimeout(() => {
		foo++;
		fooPoll.fire();
		barPoll.fire();
	}, 250);

	window.setTimeout(() => {
		foo++;
		fooPoll.fire(true);
		barPoll.fire();
		assert.false(barPoll.isActive);
	}, 500);

	window.setTimeout(() => {
		foo++;
		fooPoll.fire(false);
	}, 750);

	window.setTimeout(() => {
		assert.true(fooPoll.isActive);
		assert.is(foo, 3);
		assert.is(firedCounter, 4);
		assert.is(changedCounter, 2);
		assert.is(elseCounter, 7);
		assert.is(elseChangedCounter, 0);
		assert.is(bar, 4);
		resolve();
	}, 2000);

	clock.tick(2000);
}));



test.serial('unpoll', assert => new Promise(resolve => {
	let
		foo = 0,
		bar = false,
		baz = false,
		foobar = false,
		boo = 0
	;

	const fooPoll2 = poll(
		'foo-poll2',
		() => {
			return (foo > 0) && (foo < 3);
		},
		() => {
			boo++;
		},
		null,
		240
	);

	window.setTimeout(() => {
		foo++;
		bar = unpoll('bar-poll2');
		assert.true(fooPoll2.isActive);
	}, 250);

	window.setTimeout(() => {
		foo++;
		foobar = unpoll(fooPoll2);
		assert.false(fooPoll2.isActive);
	}, 500);

	window.setTimeout(() => {
		foo++;
		assert.is(POLLS.activePollCount, 1);
		assert.is(Object.keys(POLLS.activePolls).length, 1);
		assert.deepEqual(Object.keys(POLLS.activePolls), ['foo-poll']);
	}, 750);

	window.setTimeout(() => {
		baz = unpoll('foo-poll');
		assert.is(foo, 3);
		assert.is(boo, 1);
		assert.true(baz);
		assert.false(bar);
		assert.true(foobar);
		assert.is(POLLS.activePollCount, 0);
		assert.is(Object.keys(POLLS.activePolls).length, 0);
		resolve();
	}, 2000);

	clock.tick(2000);
}));
