/**
 * ~DIST~
 *
 * Builds dist/: every module of source/ minified on its own, under the package's banner, with a source map that
 * points back to the original in source/. Consumers without a bundler import these files directly and the tests run
 * against them too, so each module keeps its own file and its relative imports of its siblings; nothing is bundled
 * or transpiled.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import fs from 'node:fs';
import path from 'node:path';

import {minify} from 'terser';

import {
	SOURCE_DIR,
	DIST_DIR,
	PACKAGE_JSON,
	clearDirectory,
	listModuleNames,
} from './files.js';



//###[ CONSTANTS ]######################################################################################################

// comments marked for keeping (`/*!`, `@preserve`, `@license`) survive minification; file banners in the intro format
// (`/** ~NAME~ … @file **/`) are doc blocks and do not, the package's banner stands in for them in dist/
const PRESERVED_COMMENTS = /^\**!|@preserve|@license|@cc_on/i;



//###[ HELPERS ]########################################################################################################

function formatBanner(){
	const {name, version} = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8'));

	return [
		'/*!',
		` * ${name} v${version}`,
		' */',
	].join('\n');
}



// The map names its source relative to itself (dist/strings.js.map -> ../source/strings.js), so it resolves to the
// original wherever the package lies; the original's text is embedded as well, for tools that cannot reach it.
async function buildModule(moduleName, banner){
	const
		sourcePath = path.join(SOURCE_DIR, moduleName),
		mapName = `${moduleName}.map`,
		minified = await minify(
			{[`../source/${moduleName}`] : fs.readFileSync(sourcePath, 'utf8')},
			{
				format : {
					comments : PRESERVED_COMMENTS,
					preamble : banner,
				},
				sourceMap : {
					filename : moduleName,
					url : mapName,
					includeSources : true,
				},
			}
		)
	;

	// terser ends the file with the source map comment, without a final newline
	fs.writeFileSync(path.join(DIST_DIR, moduleName), `${minified.code}\n`);
	fs.writeFileSync(path.join(DIST_DIR, mapName), minified.map);
}



//###[ EXPORTS ]########################################################################################################

/**
 * Rebuilds dist/ from scratch, so a module removed from source/ leaves no file behind.
 *
 * @returns {Promise<Array<String>>} the names of the built modules, e.g. `['animation.js', 'arrays.js', …]`
 */
export async function buildDist(){
	const
		moduleNames = listModuleNames(),
		banner = formatBanner()
	;

	clearDirectory(DIST_DIR);
	await Promise.all(moduleNames.map(moduleName => buildModule(moduleName, banner)));

	return moduleNames;
}
