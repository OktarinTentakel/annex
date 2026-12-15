/**
 * ~SETUP DOM~
 *
 * Gives every test worker a browser window to run the library in: a jsdom page, whose globals (window, document,
 * HTMLElement, …) are made available as Node globals, the way the library reads them in a browser.
 *
 * Globals Node defines itself (fetch, URL, Event, navigator, …) stay Node's: replacing them would mix two
 * implementations in one test, e.g. jsdom's Event dispatched on Node's EventTarget.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import type {DOMWindow} from 'jsdom';

import {JSDOM} from 'jsdom';



//###[ CONSTANTS ]######################################################################################################

const
	HTML:string = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>',
	// the page's address, which cookies, CORS and postMessage's origin checks rely on
	PAGE_URL:string = 'https://devtest.ifschleife.de/'
;



//###[ HELPERS ]########################################################################################################

// jsdom's postMessage sends neither origin nor source and passes the message itself instead of a copy; this one
// behaves like a browser's for messages a window sends to itself: dropped if the target origin does not match the
// page's, a structured clone of the message, the page as origin and source, delivered in a later task; the target
// origin comes as a string or in an options object, where it defaults to "/", the page's own origin
function postMessageLikeABrowser(window:DOMWindow):void {
	window.postMessage = (message:unknown, targetOriginOrOptions?:string|WindowPostMessageOptions):void => {
		const
			origin:string = window.location.origin,
			targetOrigin:string = (typeof targetOriginOrOptions === 'string')
				? targetOriginOrOptions
				: (targetOriginOrOptions?.targetOrigin ?? '/')
		;

		if( (targetOrigin !== '*') && (new URL(targetOrigin, window.location.href).origin !== origin) ) return;

		const data:unknown = structuredClone(message);

		setTimeout(():void => {
			window.dispatchEvent(new window.MessageEvent('message', {
				data,
				origin,
				// jsdom types its window as its own DOMWindow, not as the DOM's Window a message's source expects
				source : window as unknown as MessageEventSource,
			}));
		}, 0);
	};
}



//###[ SETUP ]##########################################################################################################

const window:DOMWindow = new JSDOM(HTML, {url : PAGE_URL}).window;

postMessageLikeABrowser(window);

Object.getOwnPropertyNames(window)
	.filter((name:string):boolean => !(name in globalThis))
	.forEach((name:string):void => {
		Object.defineProperty(globalThis, name, {
			configurable : true,
			get : ():unknown => Reflect.get(window, name),
		});
	})
;
