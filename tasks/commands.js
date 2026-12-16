/**
 * ~COMMANDS~
 *
 * Runs the command line tools the tasks build on (jsdoc, tsc) as child processes. Their output is collected instead
 * of passed through, so it neither tears tasuku's task list apart nor gets lost: a failure carries all of it.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import {spawn} from 'node:child_process';

import {ROOT_DIR} from './files.js';



//###[ EXPORTS ]########################################################################################################

/**
 * Runs a command in the repository root and waits for it to end.
 *
 * @param {String} command - the executable, e.g. a path in node_modules/.bin
 * @param {Array<String>} args - its arguments
 * @returns {Promise<String>} everything it wrote to stdout and stderr
 * @throws {Error} naming the command and its exit code, followed by its complete output, if it exits with an error
 */
export function runCommand(command, args){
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
				reject(new Error(`commands:runCommand | "${command} ${args.join(' ')}" exited with ${code}\n${output}`));
			}
		});
	});
}
