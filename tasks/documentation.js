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
import {spawn} from 'node:child_process';

import {
	ROOT_DIR,
	DOCS_DIR,
	clearDirectory,
} from './files.js';



//###[ CONSTANTS ]######################################################################################################

export const DOCUMENTATION_DIR = path.join(DOCS_DIR, 'documentation');

const
	JSDOC_BIN = path.join(ROOT_DIR, 'node_modules', '.bin', 'jsdoc'),
	JSDOC_CONFIG = path.join(ROOT_DIR, 'jsdoc.config.json')
;



//###[ HELPERS ]########################################################################################################

// collects the output instead of passing it through, so it neither tears tasuku's task list apart nor gets lost:
// a failure carries all of it
function run(command, args){
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, {cwd : ROOT_DIR, stdio : ['ignore', 'pipe', 'pipe']});

		let output = '';
		child.stdout.on('data', data => { output += data; });
		child.stderr.on('data', data => { output += data; });

		child.on('error', reject);
		child.on('close', code => {
			if( code === 0 ){
				resolve(output);
			} else {
				reject(new Error(`documentation:run | "${command} ${args.join(' ')}" exited with ${code}\n${output}`));
			}
		});
	});
}



//###[ EXPORTS ]########################################################################################################

/**
 * Renders the reference from scratch, so pages of removed modules or members leave nothing behind.
 *
 * @returns {Promise<String>} the folder the reference went to, absolute
 * @throws {Error} with jsdoc's complete output if it fails
 */
export async function renderDocumentation(){
	clearDirectory(DOCUMENTATION_DIR);
	await run(JSDOC_BIN, ['--configure', JSDOC_CONFIG]);

	return DOCUMENTATION_DIR;
}
