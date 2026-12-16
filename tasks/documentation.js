/**
 * ~DOCUMENTATION~
 *
 * Renders the jsdoc reference from the doc blocks in source/ into docs/documentation/ (see jsdoc.config.json), which
 * GitHub Pages serves as it is: generated, never edited there.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import path from 'node:path';

import {
	ROOT_DIR,
	DOCS_DIR,
	clearDirectory,
} from './files.js';
import {runCommand} from './commands.js';



//###[ CONSTANTS ]######################################################################################################

export const DOCUMENTATION_DIR = path.join(DOCS_DIR, 'documentation');

const
	JSDOC_BIN = path.join(ROOT_DIR, 'node_modules', '.bin', 'jsdoc'),
	JSDOC_CONFIG = path.join(ROOT_DIR, 'jsdoc.config.json')
;



//###[ EXPORTS ]########################################################################################################

/**
 * Renders the reference from scratch, so pages of removed modules or members leave nothing behind.
 *
 * @returns {Promise<String>} the folder the reference went to, absolute
 * @throws {Error} with jsdoc's complete output if it fails
 */
export async function renderDocumentation(){
	clearDirectory(DOCUMENTATION_DIR);
	await runCommand(JSDOC_BIN, ['--configure', JSDOC_CONFIG]);

	return DOCUMENTATION_DIR;
}
