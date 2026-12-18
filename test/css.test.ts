import type {ExecutionContext} from 'ava';

import test from 'ava';

// in the order of the module and its tests
import {
	applyStyles,
	cssValueToNumber,
	cssUrlValueToUrl,
	cssUrlValueToUrls,
	remByPx,
} from '#annex/css.js';



// a new element in the page, so stylesheets and computed styles apply to it
function createElement(tagName:string='div', classNames:string=''):HTMLElement {
	const element:HTMLElement = document.createElement(tagName);

	element.className = classNames;
	document.body.append(element);

	return element;
}



// adds a stylesheet to the page while the closure runs
function withStylesheet<T>(css:string, closure:() => T):T {
	const stylesheet:HTMLStyleElement = document.createElement('style');

	stylesheet.textContent = css;
	document.head.append(stylesheet);

	try {
		return closure();
	} finally {
		stylesheet.remove();
	}
}



test('applyStyles', (ava:ExecutionContext):void => {
	const dialog:HTMLElement = createElement('dialog');

	// kebab-case and camelCase keys, strings as they are, numbers as px
	const writtenStyles:Record<string, string> = applyStyles(dialog, {
		color : 'red',
		lineHeight : '1',
		'font-family' : 'arial, sans-serif',
		width : 100,
		height : '100vh',
	}) as Record<string, string>;
	ava.deepEqual(writtenStyles, {
		color : 'red',
		'line-height' : '1',
		'font-family' : 'arial, sans-serif',
		width : '100px',
		height : '100vh',
	});
	ava.is(dialog.style.getPropertyValue('line-height'), '1');
	ava.is(dialog.style.getPropertyValue('width'), '100px');

	// camelCase vendor names become prefixes, custom properties keep their case
	ava.deepEqual(applyStyles(dialog, {WebkitUserSelect : 'none', msTransform : 'none', '--panelGap' : '4px'}), {
		'-webkit-user-select' : 'none',
		'-ms-transform' : 'none',
		'--panelGap' : '4px',
	});
	ava.is(dialog.style.getPropertyValue('--panelGap'), '4px');

	// other names in any case become lower case, as in a style attribute
	ava.deepEqual(applyStyles(dialog, {Color : 'red', 'Background-Color' : 'blue', OUTLINE : 'none'}), {
		color : 'red',
		'background-color' : 'blue',
		outline : 'none',
	});
	ava.is(dialog.style.getPropertyValue('background-color'), 'blue');

	// counts and factors stay bare numbers, 0 is always "0"
	ava.deepEqual(
		applyStyles(dialog, {zIndex : 100, opacity : 0.5, flex : 1, lineHeight : 1.5, 'tab-size' : 4, margin : 0}),
		{'z-index' : '100', opacity : '0.5', flex : '1', 'line-height' : '1.5', 'tab-size' : '4', margin : '0'}
	);
	ava.is(dialog.style.getPropertyValue('z-index'), '100');
	ava.is(dialog.style.getPropertyValue('line-height'), '1.5');

	// a property the browser takes only without a unit gets the bare number
	ava.deepEqual(applyStyles(dialog, {'initial-letter' : 3}), {'initial-letter' : '3'});

	// the passed styles stay untouched
	const styles:Record<string, string|number> = {width : 1000, transition : 'width 200ms, transform 1s'};
	applyStyles(dialog, styles, true);
	ava.deepEqual(styles, {width : 1000, transition : 'width 200ms, transform 1s'});

	// crossBrowser writes a -webkit- copy before each property, with every transform in a transition prefixed too
	ava.deepEqual(applyStyles(dialog, {
		width : 1000,
		height : '100vh',
		'font-family' : 'arial, sans-serif',
		transition : 'width 200ms, transform 1s, transform-origin 1s',
	}, true), {
		'-webkit-width' : '1000px',
		width : '1000px',
		'-webkit-height' : '100vh',
		height : '100vh',
		'-webkit-font-family' : 'arial, sans-serif',
		'font-family' : 'arial, sans-serif',
		'-webkit-transition' : 'width 200ms, -webkit-transform 1s, transform-origin 1s',
		transition : 'width 200ms, transform 1s, transform-origin 1s',
	});

	// crossBrowser leaves custom properties, prefixed names, prefixed transforms and other values alone
	ava.deepEqual(applyStyles(dialog, {
		'--gap' : '4px',
		'-webkit-touch-callout' : 'none',
		transition : '-webkit-transform 1s',
		'z-index' : 2,
	}, true), {
		'--gap' : '4px',
		'-webkit-touch-callout' : 'none',
		'-webkit-transition' : '-webkit-transform 1s',
		transition : '-webkit-transform 1s',
		'-webkit-z-index' : '2',
		'z-index' : '2',
	});

	// the style declaration shows what the browser took: prefixed copies of standard properties are refused
	const declaration:CSSStyleDeclaration = applyStyles(dialog, {
		width : 1000,
		height : '100vh',
		'font-family' : 'arial, sans-serif',
		transition : 'width 200ms, transform 1s',
	}, true, true) as CSSStyleDeclaration;
	ava.is(declaration, dialog.style);
	ava.is(declaration.getPropertyValue('width'), '1000px');
	ava.is(declaration.getPropertyValue('height'), '100vh');
	ava.is(declaration.getPropertyValue('-webkit-height'), '');
	ava.is(declaration.getPropertyValue('font-family'), 'arial, sans-serif');
	ava.is(declaration.getPropertyValue('transition'), 'width 200ms, transform 1s');

	// nullish values remove the property with its prefixed variants, also with crossBrowser, and are not returned
	applyStyles(dialog, {'user-select' : 'none'}, true);
	ava.is(dialog.style.getPropertyValue('-webkit-user-select'), 'none');
	ava.deepEqual(applyStyles(dialog, {
		width : null,
		height : '50vh',
		'font-family' : null,
		transition : undefined,
		'user-select' : null,
	}, true), {
		'-webkit-height' : '50vh',
		height : '50vh',
	});
	ava.is(dialog.style.getPropertyValue('width'), '');
	ava.is(dialog.style.getPropertyValue('font-family'), '');
	ava.is(dialog.style.getPropertyValue('transition'), '');
	ava.is(dialog.style.getPropertyValue('user-select'), '');
	ava.is(dialog.style.getPropertyValue('-webkit-user-select'), '');

	// SVG elements have inline styles too
	const icon:SVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
	ava.deepEqual(applyStyles(icon, {fill : 'red', fillOpacity : 0.5}), {fill : 'red', 'fill-opacity' : '0.5'});
	ava.is(icon.style.getPropertyValue('fill'), 'red');

	// what cannot be applied
	ava.throws(():void => {
		// @ts-expect-error: a string is no element
		applyStyles('dialog', {width : 100});
	}, {message : 'CSS:applyStyles | element is neither an HTML nor an SVG element'});
	ava.throws(():void => {
		// @ts-expect-error: styles are a plain object
		applyStyles(dialog, 'width: 100px');
	}, {message : 'CSS:applyStyles | styles must be a plain object'});
	ava.throws(():void => {
		applyStyles(dialog, {height : 200, width : NaN});
	}, {message : 'CSS:applyStyles | value of "width" is no finite number'});
	ava.throws(():void => {
		applyStyles(dialog, {width : Infinity});
	}, {message : 'CSS:applyStyles | value of "width" is no finite number'});
	// a failing call changes nothing, not even the styles before the bad one
	ava.is(dialog.style.getPropertyValue('height'), '50vh');

	dialog.remove();
});



test('cssValueToNumber', (ava:ExecutionContext):void => {
	// the number at the start, whatever the unit
	ava.is(cssValueToNumber(123), 123);
	ava.is(cssValueToNumber('0123a'), 123);
	ava.is(cssValueToNumber('5000px'), 5000);
	ava.is(cssValueToNumber('1.5'), 1.5);
	ava.is(cssValueToNumber('5em'), 5);
	ava.is(cssValueToNumber('1.5ex'), 1.5);
	ava.is(cssValueToNumber('1000%'), 1000);
	ava.is(cssValueToNumber('42.42em'), 42.42);
	ava.is(cssValueToNumber('0.1cm'), 0.1);
	ava.is(cssValueToNumber('.5rem'), 0.5);
	ava.is(cssValueToNumber('-0.5rem'), -0.5);
	ava.is(cssValueToNumber('  12px 4px'), 12);

	// values that do not start with a number
	ava.is(cssValueToNumber('EINSZWEIcm'), NaN);
	ava.is(cssValueToNumber('color 200ms, width 1s'), NaN);
	ava.is(cssValueToNumber('color 200ms ease-out, width 1s linear'), NaN);
	ava.is(cssValueToNumber('calc(1px + 2px)'), NaN);
	ava.is(cssValueToNumber(''), NaN);
	ava.is(cssValueToNumber(null), NaN);
});



test('cssUrlValueToUrl', (ava:ExecutionContext):void => {
	// quoted and unquoted
	ava.is(cssUrlValueToUrl('url("../img/products/shoe.jpg")'), '../img/products/shoe.jpg');
	ava.is(cssUrlValueToUrl('url(\'../img/products/shoe.jpg\')'), '../img/products/shoe.jpg');
	ava.is(cssUrlValueToUrl('url(../img/products/shoe.jpg)'), '../img/products/shoe.jpg');

	// inside a longer value, the first url
	ava.is(
		cssUrlValueToUrl('linear-gradient(white, black), something url(\'https://example.com/img/shoe.jpg\'), 1px solid'),
		'https://example.com/img/shoe.jpg'
	);
	ava.is(cssUrlValueToUrl('url(overlay.png), url(shoe.jpg)'), 'overlay.png');

	// the base url replaced
	ava.is(cssUrlValueToUrl('url(../img/products/shoe.jpg)', '..', ''), '/img/products/shoe.jpg');
	ava.is(
		cssUrlValueToUrl('url(\'../img/products/shoe.jpg\')', '../img/products', 'https://example.com'),
		'https://example.com/shoe.jpg'
	);
	ava.is(cssUrlValueToUrl('url("https://example.com/img/shoe.jpg")', 'https://example.com', '..'), '../img/shoe.jpg');
	// only at the start, and only with both
	ava.is(cssUrlValueToUrl('url(/assets/../img/shoe.jpg)', '..', ''), '/assets/../img/shoe.jpg');
	ava.is(cssUrlValueToUrl('url(../img/shoe.jpg)', '..'), '../img/shoe.jpg');

	// no url
	ava.is(cssUrlValueToUrl('../img/products/shoe.jpg', '../img/products', 'https://example.com'), null);
	ava.is(cssUrlValueToUrl('none'), null);
	ava.is(cssUrlValueToUrl('url()'), null);
	ava.is(cssUrlValueToUrl(''), null);
	ava.is(cssUrlValueToUrl(null), null);
});



test('cssUrlValueToUrls', (ava:ExecutionContext):void => {
	// every url, quoted or not, whatever separates them
	ava.deepEqual(
		cssUrlValueToUrls(`url(/img/shoe),
			url('https://example.com') url("test.jpg"),url(omg.svg)
			url(http://example.org)`
		),
		['/img/shoe', 'https://example.com', 'test.jpg', 'omg.svg', 'http://example.org']
	);
	ava.deepEqual(cssUrlValueToUrls('url(overlay.png), url(shoe.jpg)'), ['overlay.png', 'shoe.jpg']);
	ava.deepEqual(cssUrlValueToUrls('url(a.png)url(b.png)'), ['a.png', 'b.png']);
	ava.deepEqual(cssUrlValueToUrls('URL(shoe.jpg)'), ['shoe.jpg']);

	// the base url replaced in each
	ava.deepEqual(
		cssUrlValueToUrls(`
			url(/img/shoe),
			url('https://example.com') url("test.jpg"),url(omg.svg)
			url(http://example.org)
		`, 'http:', 'https:'),
		['/img/shoe', 'https://example.com', 'test.jpg', 'omg.svg', 'https://example.org']
	);

	// inside other functions, after a slash, with spaces inside the parentheses
	ava.deepEqual(
		cssUrlValueToUrls('image-set(url(shoe.jpg) 1x, url(shoe@2x.jpg) 2x)'),
		['shoe.jpg', 'shoe@2x.jpg']
	);
	ava.deepEqual(cssUrlValueToUrls('center/cover url(shoe.jpg)'), ['shoe.jpg']);
	ava.deepEqual(cssUrlValueToUrls('center/url(shoe.jpg)'), ['shoe.jpg']);
	ava.deepEqual(cssUrlValueToUrls('url( "shoe.jpg" )'), ['shoe.jpg']);

	// quotes of the other kind, data urls and escapes
	ava.deepEqual(cssUrlValueToUrls('url("it\'s.jpg")'), ['it\'s.jpg']);
	ava.deepEqual(
		cssUrlValueToUrls('url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\'/>")'),
		['data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\'/>']
	);
	ava.deepEqual(cssUrlValueToUrls('url(my\\ shoe\\(1\\).jpg)'), ['my shoe(1).jpg']);
	ava.deepEqual(cssUrlValueToUrls('url("caf\\e9 .jpg")'), ['café.jpg']);

	// names merely ending in "url" are no urls, empty urls are skipped
	ava.deepEqual(cssUrlValueToUrls('myurl(shoe.jpg) data-url(shoe.jpg)'), []);
	ava.deepEqual(cssUrlValueToUrls('url(), url(""), url(shoe.jpg)'), ['shoe.jpg']);

	// no url
	ava.deepEqual(cssUrlValueToUrls('none'), []);
	ava.deepEqual(cssUrlValueToUrls(null), []);
});



test('remByPx', (ava:ExecutionContext):void => {
	// a base in pixels, as a number or a CSS value
	ava.is(remByPx(10, 20), '0.5rem');
	ava.is(remByPx('10px', '20px'), '0.5rem');
	ava.is(remByPx(20, 16), '1.25rem');

	// the root's font size by default, from a stylesheet or an inline style
	withStylesheet('html { font-size: 20px; } .teaser { font-size: 10px; } .teaser em { font-size: 2em; }', ():void => {
		ava.is(remByPx(40), '2rem');
		ava.is(remByPx(40, null), '2rem');
		ava.is(remByPx(40, 'html'), '2rem');

		// a selector or an element, with the font size it is rendered with
		const
			teaser:HTMLElement = createElement('p', 'teaser'),
			emphasis:HTMLElement = document.createElement('em')
		;
		teaser.append(emphasis);

		ava.is(remByPx(40, '.teaser'), '4rem');
		ava.is(remByPx(40, teaser), '4rem');
		ava.is(remByPx(40, emphasis), '2rem');

		teaser.remove();
	});

	document.querySelectorAll<HTMLElement>('html, body').forEach((element:HTMLElement):void => {
		element.style.setProperty('font-size', '16px');
	});
	ava.is(remByPx(32), '2rem');
	ava.is(remByPx(42, document.body), '2.625rem');
	document.querySelectorAll<HTMLElement>('html, body').forEach((element:HTMLElement):void => {
		element.style.setProperty('font-size', '');
	});

	// what cannot be converted
	ava.is(remByPx('auto', 16), null);
	ava.is(remByPx(10, 0), null);
	ava.is(remByPx(10, -16), null);

	// a base that is no number has to be a selector finding an element
	ava.throws(():void => {
		remByPx(10, 'p.missing');
	}, {message : 'CSS:remByPx | selector "p.missing" finds no element'});
	ava.throws(():void => {
		remByPx(10, '##');
	}, {message : 'CSS:remByPx | initial is neither a number nor a valid selector'});
});
