/**
 * ~TYPES~
 *
 * Generates types/: a TypeScript declaration file per module of source/, from its jsdoc (see tsconfig.types.json).
 * IDEs read these instead of the jsdoc of the JavaScript, for consumers in TypeScript and JavaScript alike, and only
 * through them show methods as full declarations, with parameter names and docs. package.json's `types` conditions
 * point imports of source/ and dist/ here, so one set serves both.
 *
 * TypeScript writes a declaration even from a doc block it cannot read, with the broken part dropped or mangled, and
 * without an error, since it does not type-check the JavaScript here. So the generated files are checked themselves
 * afterwards, and a declaration that does not compile fails the build, unless its module is listed in
 * MODULES_WITH_BROKEN_DECLARATIONS. That list holds the modules whose doc blocks still await their rework; a listed
 * module whose declaration compiles fails the build as well, so the list only shrinks.
 *
 * TypeScript 7.0 writes the types of `@typedef` and `@callback` blocks as bare `export type` lines and leaves their
 * doc blocks apart, so IDEs show the type without its description. Each such block is moved onto its type, along
 * with its lines in the declaration map. A type that already has a doc block of its own is left as it is, so nothing
 * doubles once TypeScript attaches the blocks itself; the build then reports none moved and the step can go.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import fs from 'node:fs';
import path from 'node:path';

import {
	ROOT_DIR,
	TYPES_DIR,
	clearDirectory,
	listModuleNames,
} from './files.js';
import {runCommand} from './commands.js';



//###[ CONSTANTS ]######################################################################################################

const
	TSC_BIN = path.join(ROOT_DIR, 'node_modules', '.bin', 'tsc'),
	TYPES_CONFIG = path.join(ROOT_DIR, 'tsconfig.types.json'),
	// checks the declarations as a consumer's compiler reads them, strictly, with the browser's types; plain output,
	// since FORCE_COLOR would switch TypeScript to its coloured format, which DECLARATION_ERROR does not read
	DECLARATION_CHECK_ARGUMENTS = [
		'--pretty', 'false',
		'--ignoreConfig',
		'--noEmit',
		'--strict',
		'--target', 'esnext',
		'--module', 'nodenext',
		'--lib', 'esnext,dom,dom.iterable',
		'--types', '',
	],
	// a line of TypeScript's output naming an error in a declaration, e.g. `types/dates.d.ts(66,202): error TS2304: …`
	DECLARATION_ERROR = /^types\/(?<moduleName>[^/]+)\.d\.ts\(\d+,\d+\): error /gm,
	// the line of a doc block naming the type it defines, e.g. ` * @typedef {Object} TypeDef_CookieOptions`; dropped
	// when the block moves onto that type, since the type's own line names it then
	TYPEDEF_TAG = /^\s*\*\s*@(?:typedef|callback)\s+(?:\{.*\}\s+)?(?<typeName>[\w$]+)\s*$/,
	BASE64_DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',
	MODULES_WITH_BROKEN_DECLARATIONS = [
		'context.js',
		'css.js',
		'dates.js',
		'elements.js',
		'fonts.js',
		'images.js',
		'interaction.js',
		'requests.js',
		'strings.js',
		'viewport.js',
	]
;



//###[ HELPERS ]########################################################################################################

function toDeclarationName(moduleName){
	return moduleName.replace(/\.js$/, '.d.ts');
}



// the modules whose declarations do not compile, read from TypeScript's output
async function checkDeclarations(declarationNames){
	// relative, since the DECLARATION_ERROR pattern reads the paths TypeScript repeats in its output
	const declarationPaths = declarationNames.map(declarationName => {
		return path.relative(ROOT_DIR, path.join(TYPES_DIR, declarationName));
	});

	try {
		await runCommand(TSC_BIN, [...DECLARATION_CHECK_ARGUMENTS, ...declarationPaths]);
		return {brokenModuleNames : [], output : ''};
	} catch(error){
		const brokenModuleNames = [...new Set(
			[...error.message.matchAll(DECLARATION_ERROR)].map(match => `${match.groups.moduleName}.js`)
		)].sort();

		// a failure without any declaration named is no type error, but TypeScript itself failing
		if( brokenModuleNames.length === 0 ) throw error;

		return {brokenModuleNames, output : error.message};
	}
}



// A source map's mappings as absolute values: per generated line its segments, each segment
// [column, source, source line, source column, name?]. The encoded form stores every value but the column as the
// difference to the previous segment across lines, so lines can only be reordered in this decoded form.
function decodeMappings(mappings){
	const values = [0, 0, 0, 0, 0];

	return mappings.split(';').map(line => {
		values[0] = 0;

		return line.split(',').filter(segment => segment !== '').map(segment => {
			const deltas = [];
			let value = 0, shift = 0;

			for( const digit of segment ){
				const bits = BASE64_DIGITS.indexOf(digit);
				value += (bits & 31) << shift;

				if( bits & 32 ){
					shift += 5;
				} else {
					deltas.push((value & 1) ? -(value >>> 1) : (value >>> 1));
					value = 0;
					shift = 0;
				}
			}

			return deltas.map((delta, index) => (values[index] += delta));
		});
	});
}



function encodeMappings(lines){
	const values = [0, 0, 0, 0, 0];

	const encodeValue = number => {
		let value = (number < 0) ? ((-number << 1) | 1) : (number << 1), digits = '';

		do {
			const bits = value & 31;
			value >>>= 5;
			digits += BASE64_DIGITS[bits | ((value > 0) ? 32 : 0)];
		} while( value > 0 );

		return digits;
	};

	return lines.map(segments => {
		values[0] = 0;

		return segments.map(segment => segment.map((value, index) => {
			const delta = value - values[index];
			values[index] = value;
			return encodeValue(delta);
		}).join('')).join(',');
	}).join(';');
}



// whether the type on the line has a doc block of its own, from TypeScript or an earlier move; a file banner or a
// namespace block directly above belongs to something else
function hasOwnDocBlock(lines, typeLine){
	if( (typeLine === 0) || !lines[typeLine - 1].trim().endsWith('*/') ) return false;

	const start = lines.findLastIndex((line, index) => (index < typeLine) && line.trim().startsWith('/*'));
	const block = lines.slice(start, typeLine).join('\n');

	return !/@file\b|@namespace\b/.test(block);
}



// the next doc block of a typedef or callback that does not stand on its type, with the type's line; null if none
function findDetachedTypedefBlock(lines){
	for( let start = 0; start < lines.length; start++ ){
		if( lines[start].trim() !== '/**' ) continue;

		const end = lines.findIndex((line, index) => (index > start) && line.trim().endsWith('*/'));
		const typeName = lines.slice(start, end).map(line => TYPEDEF_TAG.exec(line)?.groups.typeName).find(Boolean);
		const typeLine = typeName
			? lines.findIndex(line => new RegExp(`^export type ${typeName}\\b`).test(line))
			: -1
		;

		if( (typeLine >= 0) && !hasOwnDocBlock(lines, typeLine) ){
			return {start, end, typeLine};
		}

		start = end;
	}

	return null;
}



// moves each detached typedef or callback block onto its type, in the declaration and its map, returning the count
function attachTypedefDocs(moduleName){
	const
		declarationPath = path.join(TYPES_DIR, toDeclarationName(moduleName)),
		mapPath = `${declarationPath}.map`,
		map = JSON.parse(fs.readFileSync(mapPath, 'utf8'))
	;

	let
		lines = fs.readFileSync(declarationPath, 'utf8').split('\n'),
		mappedLines = decodeMappings(map.mappings),
		movedCount = 0,
		block
	;

	// the map leaves out trailing lines without mappings
	mappedLines = lines.map((line, index) => mappedLines[index] ?? []);

	const moveLines = (entries, {start, end, typeLine}) => {
		const moved = entries.slice(start, end + 1).filter((entry, index) => !TYPEDEF_TAG.test(lines[start + index]));

		return (typeLine < start)
			? [...entries.slice(0, typeLine), ...moved, ...entries.slice(typeLine, start), ...entries.slice(end + 1)]
			: [...entries.slice(0, start), ...entries.slice(end + 1, typeLine), ...moved, ...entries.slice(typeLine)]
		;
	};

	while( (block = findDetachedTypedefBlock(lines)) !== null ){
		mappedLines = moveLines(mappedLines, block);
		lines = moveLines(lines, block);
		movedCount++;
	}

	if( movedCount > 0 ){
		fs.writeFileSync(declarationPath, lines.join('\n'));
		fs.writeFileSync(mapPath, JSON.stringify({...map, mappings : encodeMappings(mappedLines).replace(/;+$/, '')}));
	}

	return movedCount;
}



// The line goes on top, so the declaration map (`.d.ts.map`, which lets "go to declaration" in editors land in
// source/) is shifted by that line too: its mappings separate the declaration's lines by `;`, so one more in front.
function markAsGenerated(moduleName){
	const
		declarationPath = path.join(TYPES_DIR, toDeclarationName(moduleName)),
		mapPath = `${declarationPath}.map`,
		map = JSON.parse(fs.readFileSync(mapPath, 'utf8'))
	;

	fs.writeFileSync(
		declarationPath,
		`// generated from source/${moduleName} by \`make build\`, edit the doc blocks there, never this file\n`
			+ fs.readFileSync(declarationPath, 'utf8')
	);

	map.mappings = `;${map.mappings}`;
	fs.writeFileSync(mapPath, JSON.stringify(map));
}



//###[ EXPORTS ]########################################################################################################

/**
 * Generates types/ from scratch, so a module removed from source/ leaves no declaration behind, and checks the result.
 *
 * @returns {Promise<{declarationNames : Array<String>, brokenModuleNames : Array<String>, attachedTypedefCount :
 *   number}>} the names of the declaration files, e.g. `['animation.d.ts', 'arrays.d.ts', …]`, the listed modules
 *   whose declarations still do not compile, and how many typedef and callback blocks were moved onto their types
 * @throws {Error} with TypeScript's complete output, if generating fails or the declaration of a module outside
 *   MODULES_WITH_BROKEN_DECLARATIONS does not compile; naming the modules, if listed ones compile
 */
export async function buildTypes(){
	const
		moduleNames = listModuleNames(),
		declarationNames = moduleNames.map(toDeclarationName)
	;

	clearDirectory(TYPES_DIR);
	await runCommand(TSC_BIN, ['--project', TYPES_CONFIG]);

	const attachedTypedefCount = moduleNames.reduce((count, moduleName) => count + attachTypedefDocs(moduleName), 0);

	const
		{brokenModuleNames, output} = await checkDeclarations(declarationNames),
		unexpectedlyBroken = brokenModuleNames.filter(moduleName => !MODULES_WITH_BROKEN_DECLARATIONS.includes(moduleName)),
		fixed = MODULES_WITH_BROKEN_DECLARATIONS.filter(moduleName => !brokenModuleNames.includes(moduleName))
	;

	if( unexpectedlyBroken.length > 0 ){
		throw new Error(`types:buildTypes | declarations do not compile: ${unexpectedlyBroken.join(', ')}\n${output}`);
	}

	if( fixed.length > 0 ){
		throw new Error(
			`types:buildTypes | declarations compile now, remove from MODULES_WITH_BROKEN_DECLARATIONS: ${fixed.join(', ')}`
		);
	}

	moduleNames.forEach(markAsGenerated);

	return {declarationNames, brokenModuleNames, attachedTypedefCount};
}
