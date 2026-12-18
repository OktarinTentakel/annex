import type {ExecutionContext} from 'ava';

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import test from 'ava';

// in the order of the module and its tests
import {
	toBaseX,
	fromBaseX,
} from '#annex/conversion.js';



type EncodingFixtures = {
	worstCase : {
		text : string,
		alphabet : string,
		characterMap : {customAlphabet : string, a0b1c2d3 : string, base2 : string},
		chunks : {customAlphabet : string, a0b1c2d3 : string, x42 : string},
	},
	longText : {
		text : string,
		characterMap : {base2 : string},
		chunks : {c01 : string},
	},
};

// encodings too long to read inline: a text with every kind of character and whitespace, in an alphabet made for
// readability, and a short text in binary; the character map ones are pinned since 0.1, the chunked ones since the
// sentinel digit of 0.2
const
	ENCODINGS:EncodingFixtures = JSON.parse(
		readFileSync(join(import.meta.dirname, 'assets', 'json', 'conversion-encodings.json'), 'utf8')
	),
	WORST_CASE:EncodingFixtures['worstCase'] = ENCODINGS.worstCase,
	LONG_TEXT:string = ENCODINGS.longText.text
;



test('toBaseX', (ava:ExecutionContext):void => {
	// numbers, numerically, the way other tools write them
	ava.is(toBaseX(5, 2), '101');
	ava.is(toBaseX(-5, 2), '-101');
	ava.is(toBaseX(0, 2), '0');
	ava.is(toBaseX(140, 8), '214');
	ava.is(toBaseX(42, 10), '42');
	ava.is(toBaseX(-666, 13), '-3C3');
	ava.is(toBaseX(110, 16), '6E');
	ava.is(toBaseX(0xff, 16), 'FF');
	ava.is(toBaseX(42, 64), 'q');
	ava.is(toBaseX(-42, 64), '-q');
	ava.is(toBaseX(Number.MAX_SAFE_INTEGER, 36), '2GOSA7PA2GV');

	// numbers in custom alphabets, sorted like base64 as far as their characters are base64's
	ava.is(toBaseX(-42, '0123456789'), '-42');
	ava.is(toBaseX(42, ['56789', '012', '4', '3']), '42');
	ava.is(toBaseX(42, 'abcdefghij'), 'ec');
	ava.is(toBaseX(5, ['0', '1']), '101');
	ava.is(toBaseX(5, ['1', '0']), '101');
	ava.is(toBaseX(1193972930, WORST_CASE.alphabet), 'DAHEPHN');
	ava.is(toBaseX(42, '😀😂🙂🙃🤔'), '😂🙃🙂');

	// strings in base 64 are their base64, of any length
	ava.is(toBaseX('foobar'), 'Zm9vYmFy');
	ava.is(toBaseX('foobarbaz-foobarbaz'), 'Zm9vYmFyYmF6LWZvb2JhcmJheg');
	ava.is(toBaseX('//////'), 'Ly8vLy8v');
	ava.is(toBaseX('ÿÿÿ'), 'w7/Dv8O/');
	ava.is(toBaseX('42', 64), 'NDI');
	ava.is(toBaseX(''), '');

	// short strings numerically, in other bases, leading zero digits of their base64 included
	ava.is(toBaseX('äす', 36), '2R0IRAWKK');
	ava.is(toBaseX('ab', 36), '7R7S');
	ava.is(toBaseX('\u0000x', 36), '5MN4');
	ava.is(toBaseX('', 36), '1');

	// floats are no numbers here, but encoded as their string
	ava.is(toBaseX(1.5, 16), toBaseX('1.5', 16));

	// longer values in chunks, separated by the alphabet's first character
	ava.is(toBaseX(LONG_TEXT, 36, false, true), '2KEI5MSV02WGB69OX02ICXSJ2K0326RFUTB02K2Y8LV203273A1V40GSHD3');
	ava.is(
		toBaseX(LONG_TEXT, 16, false, true),
		'3A12F29EB1043ACDCA2380389313D8B50471AD274F6039C9BEC5B20471C48937E0323E6AD'
	);
	ava.is(
		toBaseX(LONG_TEXT, 12, false, true),
		'4A55431A8AB05899256194A0489A5A48683061641BA158304A27316913106164B29574902351A568'
	);
	ava.is(toBaseX(LONG_TEXT, ['c', '0', '1'], false, true), ENCODINGS.longText.chunks.c01);
	ava.is(toBaseX('1193972930', WORST_CASE.alphabet, false, true), 'KECHCGW4AMCZZSMW4AKHZ');
	ava.is(toBaseX(WORST_CASE.text, WORST_CASE.alphabet, false, true), WORST_CASE.chunks.customAlphabet);
	ava.is(toBaseX(WORST_CASE.text, 'a0b1c2d3', false, true), WORST_CASE.chunks.a0b1c2d3);
	ava.is(toBaseX(WORST_CASE.text, 'x42', false, true), WORST_CASE.chunks.x42);
	ava.is(toBaseX('', 36, false, true), '');

	// numbers in chunks
	ava.is(toBaseX(2 ** 40, 36, false, true), '2CQIEB2B02U');
	ava.is(toBaseX(-666, 13, false, true), '-3A1B');

	// chunk sizes from 1 to 7, nullish for the default of 6
	ava.is(
		toBaseX(LONG_TEXT, 36, false, true, 1),
		'3O03104L04703603H04904703M03X03N04503K03X04L04A03603H04H04D03M03H03403W03N03T04D03U03M04E04H04E03K03I03404B'
		+'03L03H04L046'
	);
	ava.is(toBaseX(LONG_TEXT, 36, false, true, 7), '3UGOCGUZA04F1MDHMCX04UD6HG5EV03N1J55TQ303T4WLMHZR022VCAMC');
	ava.is(toBaseX(LONG_TEXT, 36, false, true, null), toBaseX(LONG_TEXT, 36, false, true, 6));

	// anything with the character map, which takes precedence over chunks
	ava.is(toBaseX(LONG_TEXT, 36, true), 'U70R0DCN0F0DS04T0BQ040R0GCN0N0JSNA03TZ0J01S0K0N0KQOA0HRN0R0C');
	ava.is(toBaseX(LONG_TEXT, 36, true, true), toBaseX(LONG_TEXT, 36, true));
	ava.is(
		toBaseX(LONG_TEXT, 16, true),
		'1CB4B3805153A381A2A1B36182A4B3B0515473E1A15E291B263E271A3F473F1816E3C19154B37'
	);
	ava.is(
		toBaseX(LONG_TEXT, 12, true),
		'3B0633700B0B2A11700B39583A00937583371180B2A22911B392A09573A4A11B4B39226229226372B09119382A33700A'
	);
	ava.is(toBaseX(LONG_TEXT, 2, true), ENCODINGS.longText.characterMap.base2);
	ava.is(toBaseX('1193972930', WORST_CASE.alphabet, true), 'SZHCGSA6APCESANAPA6SD');
	ava.is(toBaseX(WORST_CASE.text, WORST_CASE.alphabet, true), WORST_CASE.characterMap.customAlphabet);
	ava.is(toBaseX(WORST_CASE.text, 'a0b1c2d3', true), WORST_CASE.characterMap.a0b1c2d3);
	ava.is(toBaseX(WORST_CASE.text, 2, true), WORST_CASE.characterMap.base2);
	ava.is(toBaseX('', 36, true), '');

	// numbers with the character map are encoded as their string, sign included
	ava.is(toBaseX(-5, 64, true), 'LTU');
	ava.is(toBaseX(-5, 16, true), '050D0E');

	// unusable bases and alphabets
	ava.throws(():void => { toBaseX(66, 1); }, {
		message : 'Conversion:toBaseX | base not usable, smaller than 2 or larger than 64',
	});
	ava.throws(():void => { toBaseX(66, 65); }, {
		message : 'Conversion:toBaseX | base not usable, smaller than 2 or larger than 64',
	});
	ava.throws(():void => { toBaseX(66, 2.5); }, {
		message : 'Conversion:toBaseX | base not usable, must be an integer',
	});
	ava.throws(():void => { toBaseX(66, ['a']); }, {
		message : 'Conversion:toBaseX | alphabet not usable, must have between two and 64 chars',
	});
	ava.throws(():void => { toBaseX(66, 'a'); }, {
		message : 'Conversion:toBaseX | alphabet not usable, must have between two and 64 chars',
	});
	ava.throws(():void => { toBaseX(66, 'a{b'); }, {
		message : 'Conversion:toBaseX | invalid alphabet, must not contain "{", "}" or "-"',
	});
	ava.throws(():void => { toBaseX(12, 'abc-'); }, {
		message : 'Conversion:toBaseX | invalid alphabet, must not contain "{", "}" or "-"',
	});
	ava.throws(():void => { toBaseX(LONG_TEXT, 2, false, true); }, {
		message : 'Conversion:toBaseX | alphabet not usable for chunks, less than 3 chars',
	});

	// values too large or too long for the way of encoding, and chunk sizes past the safe integer range
	ava.throws(():void => { toBaseX(2 ** 53, 36); }, {
		message : 'Conversion:toBaseX | 9007199254740992 is outside the safe integer range, pass it as a string',
	});
	ava.throws(():void => { toBaseX(LONG_TEXT, 36); }, {
		message : 'Conversion:toBaseX | value too long for numerical encoding, use chunks or the character map',
	});
	ava.throws(():void => { toBaseX(LONG_TEXT, 36, false, true, 0); }, {
		message : 'Conversion:toBaseX | chunkSize must be an integer from 1 to 7',
	});
	ava.throws(():void => { toBaseX(LONG_TEXT, 36, false, true, 8); }, {
		message : 'Conversion:toBaseX | chunkSize must be an integer from 1 to 7',
	});
	ava.throws(():void => { toBaseX(LONG_TEXT, 36, false, true, 1.5); }, {
		message : 'Conversion:toBaseX | chunkSize must be an integer from 1 to 7',
	});
});



test('fromBaseX', (ava:ExecutionContext):void => {
	// numbers, marked by braces, by the flag or by passing a number
	ava.is(fromBaseX('{101}', 2), 5);
	ava.is(fromBaseX('101', ['0', '1'], false, false, true), 5);
	ava.is(fromBaseX('{101}', ['1', '0']), 5);
	ava.is(fromBaseX(-101, 2), -5);
	ava.is(fromBaseX(214, 8), 140);
	ava.is(fromBaseX('{42}', 10), 42);
	ava.is(fromBaseX('-42', '0123456789', false, false, true), -42);
	ava.is(fromBaseX(42, ['56789', '012', '4', '3']), 42);
	ava.is(fromBaseX('{ec}', 'abcdefghij'), 42);
	ava.is(fromBaseX('{-3C3}', 13), -666);
	ava.is(fromBaseX('{6E}', 16), 110);
	ava.is(fromBaseX('{FF}', 16), 0xff);
	ava.is(fromBaseX('q', 64, false, false, true), 42);
	ava.is(fromBaseX('-q', 64, false, false, true), -42);
	ava.is(fromBaseX(66, 64), 3770);
	ava.is(fromBaseX('{DAHEPHN}', WORST_CASE.alphabet), 1193972930);
	ava.is(fromBaseX('{😂🙃🙂}', '😀😂🙂🙃🤔'), 42);

	// strings in base 64
	ava.is(fromBaseX('Zm9vYmFy'), 'foobar');
	ava.is(fromBaseX('Zm9vYmFyYmF6LWZvb2JhcmJheg'), 'foobarbaz-foobarbaz');
	ava.is(fromBaseX('Ly8vLy8v'), '//////');
	ava.is(fromBaseX('w7/Dv8O/'), 'ÿÿÿ');
	ava.is(fromBaseX('NDI', 64), '42');
	ava.is(fromBaseX(''), '');

	// short strings numerically, in other bases
	ava.is(fromBaseX('2R0IRAWKK', 36), 'äす');
	ava.is(fromBaseX('7R7S', 36), 'ab');
	ava.is(fromBaseX('5MN4', 36), '\u0000x');
	ava.is(fromBaseX('1', 36), '');

	// floats come back as their string
	ava.is(fromBaseX(toBaseX(1.5, 16), 16), '1.5');

	// longer values in chunks
	ava.is(fromBaseX('2KEI5MSV02WGB69OX02ICXSJ2K0326RFUTB02K2Y8LV203273A1V40GSHD3', 36, false, true), LONG_TEXT);
	ava.is(
		fromBaseX('3A12F29EB1043ACDCA2380389313D8B50471AD274F6039C9BEC5B20471C48937E0323E6AD', 16, false, true),
		LONG_TEXT
	);
	ava.is(
		fromBaseX('4A55431A8AB05899256194A0489A5A48683061641BA158304A27316913106164B29574902351A568', 12, false, true),
		LONG_TEXT
	);
	ava.is(fromBaseX(ENCODINGS.longText.chunks.c01, ['c', '0', '1'], false, true), LONG_TEXT);
	ava.is(fromBaseX('KECHCGW4AMCZZSMW4AKHZ', WORST_CASE.alphabet, false, true), '1193972930');
	ava.is(fromBaseX(WORST_CASE.chunks.customAlphabet, WORST_CASE.alphabet, false, true), WORST_CASE.text);
	ava.is(fromBaseX(WORST_CASE.chunks.a0b1c2d3, 'a0b1c2d3', false, true), WORST_CASE.text);
	ava.is(fromBaseX(WORST_CASE.chunks.x42, 'x42', false, true), WORST_CASE.text);
	ava.is(fromBaseX('', 36, false, true), '');

	// numbers in chunks
	ava.is(fromBaseX('{2CQIEB2B02U}', 36, false, true), 2 ** 40);
	ava.is(fromBaseX('{-3A1B}', 13, false, true), -666);

	// anything with the character map, as strings unless marked as numbers
	ava.is(fromBaseX('U70R0DCN0F0DS04T0BQ040R0GCN0N0JSNA03TZ0J01S0K0N0KQOA0HRN0R0C', 36, true), LONG_TEXT);
	ava.is(
		fromBaseX('1CB4B3805153A381A2A1B36182A4B3B0515473E1A15E291B263E271A3F473F1816E3C19154B37', 16, true),
		LONG_TEXT
	);
	ava.is(
		fromBaseX(
			'3B0633700B0B2A11700B39583A00937583371180B2A22911B392A09573A4A11B4B39226229226372B09119382A33700A',
			12,
			true
		),
		LONG_TEXT
	);
	ava.is(fromBaseX(ENCODINGS.longText.characterMap.base2, 2, true), LONG_TEXT);
	ava.is(fromBaseX('SZHCGSA6APCESANAPA6SD', WORST_CASE.alphabet, true), '1193972930');
	ava.is(fromBaseX(WORST_CASE.characterMap.customAlphabet, WORST_CASE.alphabet, true), WORST_CASE.text);
	ava.is(fromBaseX(WORST_CASE.characterMap.a0b1c2d3, 'a0b1c2d3', true), WORST_CASE.text);
	ava.is(fromBaseX(WORST_CASE.characterMap.base2, 2, true), WORST_CASE.text);
	ava.is(fromBaseX('LTU', 64, true), '-5');
	ava.is(fromBaseX('LTU', 64, true, false, true), -5);
	ava.is(fromBaseX('050D0E', 16, true, false, true), -5);

	// unusable bases and alphabets
	ava.throws(():void => { fromBaseX(66, 1); }, {
		message : 'Conversion:fromBaseX | base not usable, smaller than 2 or larger than 64',
	});
	ava.throws(():void => { fromBaseX(66, 65); }, {
		message : 'Conversion:fromBaseX | base not usable, smaller than 2 or larger than 64',
	});
	ava.throws(():void => { fromBaseX(66, ['a']); }, {
		message : 'Conversion:fromBaseX | alphabet not usable, must have between two and 64 chars',
	});
	ava.throws(():void => { fromBaseX(66, 'a'); }, {
		message : 'Conversion:fromBaseX | alphabet not usable, must have between two and 64 chars',
	});
	ava.throws(():void => { fromBaseX(ENCODINGS.longText.chunks.c01, 2, false, true); }, {
		message : 'Conversion:fromBaseX | alphabet not usable for chunks, less than 3 chars',
	});

	// values that are no encoding in the alphabet and way of encoding given
	ava.throws(():void => { fromBaseX('{0123}', 2); }, {
		message : 'Conversion:fromBaseX | "2" is not part of the alphabet',
	});
	ava.throws(():void => { fromBaseX('/w', 64); }, {
		message : 'Conversion:fromBaseX | cannot decode "/w"',
	});
	ava.throws(():void => { fromBaseX('ZZZ', 36, true); }, {
		message : 'Conversion:fromBaseX | cannot decode "iii"',
	});
	ava.throws(():void => { fromBaseX('Zm9v', 64, true, false, true); }, {
		message : 'Conversion:fromBaseX | "foo" is no number',
	});
	ava.throws(():void => { fromBaseX('', 36, false, false, true); }, {
		message : 'Conversion:fromBaseX | no digits to decode',
	});

	// strings encoded by annex 0.1, before the sentinel digit, are refused instead of decoded wrongly
	ava.throws(():void => { fromBaseX('16W33YPUS', 36); }, {
		message : 'Conversion:fromBaseX | "16W33YPUS" is no chunk written by toBaseX',
	});
	ava.throws(():void => { fromBaseX('I148ZRU0U2W9MNW0FYJVW1J0YSDJ8SA0HOKBYU10YSODEU305M6O2', 36, false, true); }, {
		message : 'Conversion:fromBaseX | "I148ZRU" is no chunk written by toBaseX',
	});
});
