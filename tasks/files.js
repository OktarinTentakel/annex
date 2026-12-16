/**
 * ~FILES~
 *
 * Paths and file helpers the modules in tasks/ share: the repository's folders, emptying a generated one, and paths as
 * the repository names them.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';



//###[ CONSTANTS ]######################################################################################################

export const
	ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
	SOURCE_DIR = path.join(ROOT_DIR, 'source'),
	DIST_DIR = path.join(ROOT_DIR, 'dist'),
	TYPES_DIR = path.join(ROOT_DIR, 'types'),
	DOCS_DIR = path.join(ROOT_DIR, 'docs'),
	PACKAGE_JSON = path.join(ROOT_DIR, 'package.json')
;



//###[ EXPORTS ]########################################################################################################

/**
 * Turns an absolute path into the repository's own, with forward slashes on every system.
 *
 * @param {String} filePath - absolute path inside the repository
 * @returns {String} the path relative to the repository root, e.g. `dist/strings.js`
 */
export function toRepositoryPath(filePath){
	return path.relative(ROOT_DIR, filePath).split(path.sep).join('/');
}



/**
 * Empties a folder of generated files, creating it if it is missing, so a build leaves nothing of a removed source
 * behind.
 *
 * @param {String} dirPath - absolute path of the folder
 */
export function clearDirectory(dirPath){
	fs.rmSync(dirPath, {recursive : true, force : true});
	fs.mkdirSync(dirPath, {recursive : true});
}



/**
 * Lists the library's modules: the JavaScript files directly in source/, sorted by name.
 *
 * @returns {Array<String>} file names, e.g. `['animation.js', 'arrays.js', …]`
 */
export function listModuleNames(){
	return fs.readdirSync(SOURCE_DIR)
		.filter(fileName => fileName.endsWith('.js'))
		.sort()
	;
}
