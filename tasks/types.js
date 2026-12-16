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
	MODULES_WITH_BROKEN_DECLARATIONS = [
		'animation.js',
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
 * @returns {Promise<{declarationNames : Array<String>, brokenModuleNames : Array<String>}>} the names of the
 *   declaration files, e.g. `['animation.d.ts', 'arrays.d.ts', …]`, and the listed modules whose declarations still
 *   do not compile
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

	return {declarationNames, brokenModuleNames};
}
