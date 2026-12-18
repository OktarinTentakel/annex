import type {ExecutionContext} from 'ava';
import type {Clock} from '@sinonjs/fake-timers';
import type {TypeDef_ClassChanges, TypeDef_EasingFunction} from '#annex/animation.js';
import type {Deferred} from '#annex/basic.js';

import test from 'ava';
import FakeTimers from '@sinonjs/fake-timers';

// in the order of the module and its tests
import {
	EasingFunctions,
	transition,
} from '#annex/animation.js';



type TransitionDeferred = Deferred<HTMLElement|SVGElement>;

const
	// transitions for the cards: opening ends after 400ms (transform's delay plus duration), closing after 500ms
	STYLESHEET:string = `
		.card.is-open { transition: opacity 200ms, transform 300ms 100ms; }
		.card.is-closing { transition: opacity 500ms; }
	`,
	// transition waits for two frames before it measures and for two more once the transitions have ended; jsdom
	// has no requestAnimationFrame, so each frame is a 16ms timeout, and this leaves room around their 64ms
	FRAMES_MS:number = 100
;

// transition waits on the window's timers, which run on a fake clock the tests advance by hand, so every wait ends
// exactly when it is due; the tests share that clock, so they run one after the other
let clock:Clock;



// a new element in the page, styled by STYLESHEET
function createCard(classNames:string=''):HTMLElement {
	const card:HTMLElement = document.createElement('div');

	card.className = `card ${classNames}`.trim();
	document.body.append(card);

	return card;
}



test.before(():void => {
	clock = FakeTimers.withGlobal(window).install({toFake : ['setTimeout', 'clearTimeout']});
	document.head.insertAdjacentHTML('beforeend', `<style>${STYLESHEET}</style>`);
});

test.after.always(():void => {
	clock.uninstall();
});



test.serial('EasingFunctions', (ava:ExecutionContext):void => {
	// every easing starts at 0 and ends at 1
	Object.entries(EasingFunctions).forEach(([name, easing]:[string, TypeDef_EasingFunction]):void => {
		ava.is(easing(0), 0, `${name} starts at 0`);
		ava.is(easing(1), 1, `${name} ends at 1`);
	});

	// linear keeps the progress as it is
	ava.is(EasingFunctions.linear(0.3), 0.3);

	// halfway, "in" is behind and "out" ahead, by the same amount
	ava.is(EasingFunctions.easeInQuad(0.5), 0.25);
	ava.is(EasingFunctions.easeOutQuad(0.5), 0.75);
	ava.is(EasingFunctions.easeInCubic(0.5), 0.125);
	ava.is(EasingFunctions.easeOutCubic(0.5), 0.875);
	ava.is(EasingFunctions.easeInQuart(0.5), 0.0625);
	ava.is(EasingFunctions.easeOutQuart(0.5), 0.9375);
	ava.is(EasingFunctions.easeInQuint(0.5), 0.03125);
	ava.is(EasingFunctions.easeOutQuint(0.5), 0.96875);

	// "inOut" runs its "in" easing in the first half and meets the middle halfway
	ava.is(EasingFunctions.easeInOutQuad(0.25), 0.125);
	ava.is(EasingFunctions.easeInOutCubic(0.25), 0.0625);
	ava.is(EasingFunctions.easeInOutQuart(0.25), 0.03125);
	ava.is(EasingFunctions.easeInOutQuint(0.25), 0.015625);
	ava.is(EasingFunctions.easeInOutQuad(0.5), 0.5);
	ava.is(EasingFunctions.easeInOutCubic(0.5), 0.5);
	ava.is(EasingFunctions.easeInOutQuart(0.5), 0.5);
	ava.is(EasingFunctions.easeInOutQuint(0.5), 0.5);
});



test.serial('transition', async (ava:ExecutionContext):Promise<void> => {
	// class changes: resolves with the element once the longest delay plus duration has passed
	const
		card:HTMLElement = createCard(),
		opening:TransitionDeferred = transition(card, {add : 'is-open'})
	;

	ava.true(card.classList.contains('is-open'));
	await clock.tickAsync(400);
	ava.is(opening.status, 'pending');
	await clock.tickAsync(FRAMES_MS);
	ava.is(opening.status, 'fulfilled');
	ava.is(await opening.promise, card);

	// removes before it adds, class names separated by any whitespace, or in arrays
	const
		row:HTMLElement = createCard('is-new is-active is-highlighted'),
		sortingChanges:TypeDef_ClassChanges = {remove : ['is-new  is-active', 'is-highlighted'], add : ' is-sorted\tis-active '},
		sorting:TransitionDeferred = transition(row, sortingChanges)
	;

	ava.deepEqual([...row.classList], ['card', 'is-sorted', 'is-active']);
	await clock.tickAsync(FRAMES_MS);
	ava.is(sorting.status, 'fulfilled');

	// style changes: their own transition counts, delay included, and the object passed in stays as it is
	const
		banner:HTMLElement = createCard(),
		fadeOut:Record<string, string|number> = {opacity : 0, transition : 'opacity 300ms ease 100ms'},
		fading:TransitionDeferred = transition(banner, null, fadeOut)
	;

	ava.is(banner.style.opacity, '0');
	await clock.tickAsync(400);
	ava.is(fading.status, 'pending');
	await clock.tickAsync(FRAMES_MS);
	ava.is(fading.status, 'fulfilled');
	ava.deepEqual(fadeOut, {opacity : 0, transition : 'opacity 300ms ease 100ms'});

	// a transition given under a vendor key applies under the standard key as well
	const
		legacyBanner:HTMLElement = createCard(),
		legacyFading:TransitionDeferred = transition(legacyBanner, null, {opacity : 0, '-webkit-transition' : 'opacity 250ms'})
	;

	ava.is(legacyBanner.style.transition, 'opacity 250ms');
	await clock.tickAsync(250);
	ava.is(legacyFading.status, 'pending');
	await clock.tickAsync(FRAMES_MS);
	ava.is(legacyFading.status, 'fulfilled');

	// without any transition, it resolves within a few frames; no changes at all are fine too
	const
		plainCard:HTMLElement = createCard(),
		unchanged:TransitionDeferred = transition(plainCard, null, null)
	;

	await clock.tickAsync(FRAMES_MS);
	ava.is(unchanged.status, 'fulfilled');

	// SVG elements transition the same way
	const marker:SVGCircleElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
	document.body.append(marker);

	const highlighting:TransitionDeferred = transition(marker, {add : 'is-highlighted'});
	ava.true(marker.classList.contains('is-highlighted'));
	await clock.tickAsync(FRAMES_MS);
	ava.is(await highlighting.promise, marker);

	// a later call interrupts: the earlier Deferred resolves at once, the later one waits for its own transitions
	const
		drawer:HTMLElement = createCard(),
		drawerOpening:TransitionDeferred = transition(drawer, {add : 'is-open'})
	;

	await clock.tickAsync(FRAMES_MS);
	const drawerClosing:TransitionDeferred = transition(drawer, {remove : 'is-open', add : 'is-closing'});
	ava.is(drawerOpening.status, 'fulfilled');
	ava.is(await drawerOpening.promise, drawer);
	await clock.tickAsync(500);
	ava.is(drawerClosing.status, 'pending');
	await clock.tickAsync(FRAMES_MS);
	ava.is(drawerClosing.status, 'fulfilled');

	// an interrupted call that asked to reject does, with an "interrupted" error holding the element
	const
		dialog:HTMLElement = createCard(),
		dialogOpening:TransitionDeferred = transition(dialog, {add : 'is-open'}, null, true),
		interruption:Promise<Error & {element : HTMLElement}> = ava.throwsAsync<Error & {element : HTMLElement}>(
			dialogOpening.promise,
			{message : 'interrupted'}
		)
	;

	transition(dialog, {remove : 'is-open'});
	ava.is((await interruption).element, dialog);

	// whether it rejects is up to the interrupted call alone, not to the one interrupting it
	const
		menu:HTMLElement = createCard(),
		menuOpening:TransitionDeferred = transition(menu, {add : 'is-open'}),
		menuClosing:TransitionDeferred = transition(menu, {remove : 'is-open'}, null, true)
	;

	ava.is(menuOpening.status, 'fulfilled');
	await clock.tickAsync(FRAMES_MS);
	ava.is(menuClosing.status, 'fulfilled');

	// calls within the same frame interrupt each other as well, and the interrupted call's waiting ends without
	// touching the later one, which a third call still interrupts
	const
		toggle:HTMLElement = createCard(),
		firstClick:TransitionDeferred = transition(toggle, {add : 'is-open'}),
		secondClick:TransitionDeferred = transition(toggle, {remove : 'is-open', add : 'is-closing'})
	;

	ava.is(firstClick.status, 'fulfilled');
	await clock.tickAsync(450);
	ava.is(secondClick.status, 'pending');
	const thirdClick:TransitionDeferred = transition(toggle, {remove : 'is-closing'});
	ava.is(secondClick.status, 'fulfilled');
	await clock.tickAsync(FRAMES_MS);
	ava.is(thirdClick.status, 'fulfilled');

	// a call with refused styles does not start, and leaves the running transition as it is
	const
		panel:HTMLElement = createCard(),
		panelOpening:TransitionDeferred = transition(panel, {add : 'is-open'}, null, true)
	;

	ava.throws(
		():TransitionDeferred => transition(panel, null, {width : Infinity}),
		{message : 'CSS:applyStyles | value of "width" is no finite number'}
	);
	ava.is(panelOpening.status, 'pending');
	await clock.tickAsync(500 + FRAMES_MS);
	ava.is(panelOpening.status, 'fulfilled');

	// unusable arguments
	ava.throws(
		// @ts-expect-error: no element
		():TransitionDeferred => transition('.card', {add : 'is-open'}),
		{message : 'Animation:transition | element is not usable'}
	);
	ava.throws(
		// @ts-expect-error: class changes come as an object with "add" and "remove"
		():TransitionDeferred => transition(createCard(), ['is-open']),
		{message : 'Animation:transition | classChanges is not a plain object'}
	);
	ava.throws(
		// @ts-expect-error: style changes come as an object of properties
		():TransitionDeferred => transition(createCard(), null, 'opacity: 0'),
		{message : 'Animation:transition | styleChanges is not a plain object'}
	);
});
