/**
 * ~EXAMPLES~
 *
 * The example pages import annex from docs/examples/lib/annex/, since GitHub Pages serves only docs/: copies of
 * source/ and dist/, generated, never edited there.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import fs from 'node:fs';
import path from 'node:path';

import {
	SOURCE_DIR,
	DIST_DIR,
	DOCS_DIR,
	clearDirectory,
} from './files.js';



//###[ CONSTANTS ]######################################################################################################

export const
	EXAMPLES_DIR = path.join(DOCS_DIR, 'examples'),
	EXAMPLES_LIBRARY_DIR = path.join(EXAMPLES_DIR, 'lib', 'annex')
;



//###[ HELPERS ]########################################################################################################

function copyFiles(fromDir, toDir, fFilter){
	clearDirectory(toDir);

	const fileNames = fs.readdirSync(fromDir).filter(fFilter);
	for( const fileName of fileNames ){
		fs.copyFileSync(path.join(fromDir, fileName), path.join(toDir, fileName));
	}

	return fileNames;
}



//###[ EXPORTS ]########################################################################################################

/**
 * Replaces the examples' copies of source/ and dist/ with the current files, so the pages show what was built last.
 *
 * @returns {Number} the number of files copied
 */
export function copyLibraryToExamples(){
	const
		sourceFileNames = copyFiles(
			SOURCE_DIR,
			path.join(EXAMPLES_LIBRARY_DIR, 'source'),
			fileName => fileName.endsWith('.js')
		),
		distFileNames = copyFiles(
			DIST_DIR,
			path.join(EXAMPLES_LIBRARY_DIR, 'dist'),
			fileName => /\.js(\.map)?$/.test(fileName)
		)
	;

	return sourceFileNames.length + distFileNames.length;
}
