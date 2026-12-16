/**
 * ~TASKS~
 *
 * Build, serve and document annex, run by tasuku. Pick a task with --task:
 * - build: minify source/ into dist/, update the examples' copies of both, and generate the declarations in types/
 * - docs: render the jsdoc reference into docs/documentation/
 * - start: build and document, serve docs/ with live reload, and do both again on changes to source/
 *
 * The work itself lives in the modules in tasks/, the log format in tasks/log.js; this file runs them.
 *
 * @file
 **/



//###[ IMPORTS ]########################################################################################################

import fs from 'node:fs';
import path from 'node:path';
import {styleText} from 'node:util';

import task from 'tasuku';
import yargs from 'yargs';
import browserSync from 'browser-sync';
import Watcher from 'watcher';

import {log, formatTime} from './tasks/log.js';
import {
	ROOT_DIR,
	SOURCE_DIR,
	TYPES_DIR,
	DOCS_DIR,
	PACKAGE_JSON,
	toRepositoryPath,
} from './tasks/files.js';
import {buildDist} from './tasks/dist.js';
import {buildTypes} from './tasks/types.js';
import {EXAMPLES_DIR, EXAMPLES_LIBRARY_DIR, copyLibraryToExamples} from './tasks/examples.js';
import {DOCUMENTATION_DIR, renderDocumentation} from './tasks/documentation.js';



//###[ ARGV ]###########################################################################################################

const
	argv = yargs(process.argv).argv,
	TASK = `${argv.task ?? ''}`.trim(),
	HOST = `${argv.host ?? ''}`.trim() || '0.0.0.0',
	PORT = parseInt(`${argv.port ?? ''}`.trim() || '443', 10),
	// the port the browser uses, which differs from PORT when Docker maps it elsewhere on the host
	PUBLIC_PORT = parseInt(`${argv.publicPort ?? ''}`.trim() || `${PORT}`, 10),
	PROTOCOL = (`${argv.protocol ?? ''}`.trim() === 'http') ? 'http' : 'https'
;



//###[ CONSTANTS ]######################################################################################################

const
	// the start-up banner: the logo, a tagline, then aligned entries (label column of BANNER_LABEL_WIDTH)
	BANNER_LOGO = [
		' █████╗ ███╗   ██╗███╗   ██╗███████╗██╗  ██╗',
		'██╔══██╗████╗  ██║████╗  ██║██╔════╝╚██╗██╔╝',
		'███████║██╔██╗ ██║██╔██╗ ██║█████╗   ╚███╔╝ ',
		'██╔══██║██║╚██╗██║██║╚██╗██║██╔══╝   ██╔██╗ ',
		'██║  ██║██║ ╚████║██║ ╚████║███████╗██╔╝ ██╗',
		'╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝',
	],
	BANNER_TAGLINE = 'everyday frontend solutions',
	BANNER_RULE = '─────────────────────────────────────────────────────────',
	BANNER_INDENT = '  ',
	BANNER_LABEL_WIDTH = 10,

	// the terminal width tasuku is told when stdout is no terminal, see prepareOutputForTasuku()
	TASUKU_COLUMNS = 1000,

	// recent events the watcher task shows under its line, see watch()
	WATCHER_EVENT_LINES = 5,

	WATCHER_CONFIG = {
		ignoreInitial : true,
		recursive : true,
		// the examples' copies of the library are written by the rebuild itself, which reloads on its own
		ignore : targetPath => targetPath.startsWith(EXAMPLES_LIBRARY_DIR),
	},
	WATCHER_EVENTS = ['add', 'change', 'unlink'],

	BROWSER_SYNC_CONFIG = {
		server : {
			baseDir : DOCS_DIR,
		},
		// the request examples send POST, PUT and the like to static files, which a static server only answers for GET
		middleware : [
			(request, response, fNext) => {
				request.method = 'GET';
				fNext();
			},
		],
		host : HOST,
		port : PORT,
		https : PROTOCOL === 'https',
		open : false,
		ghostMode : false,
		ui : false,
		notify : false,
		logLevel : 'silent',
	}
;



//###[ HELPERS ]########################################################################################################

// `docker compose up` gives the container no terminal, so stdout is no TTY there, and tasuku would neither animate
// nor know the width. Without a width it assumes 80 columns: before every update it moves the cursor up by the rows
// its last output took, counting each line longer than the width as wrapped. In a wider terminal such a line does
// not wrap, the cursor lands too high, and every update erases one more line of the log above the list. The real
// width is unknowable there (and Compose prefixes each line), so tasuku gets a width no line reaches. In a real
// terminal (`make build`, `make build-docs`), tasuku reads the actual width and nothing changes. tasuku checks all
// this when the first task starts, so this runs before any; colours are decided at import, hence FORCE_COLOR.
function prepareOutputForTasuku(){
	if( process.stdout.isTTY ) return;

	process.stdout.isTTY = true;
	process.stdout.columns = TASUKU_COLUMNS;
}



// during development an unexpected error must not take the server down: logged, the watcher retries on the next save
function keepAliveOnErrors(){
	process.on('uncaughtException', error => {
		log.error(`tasks | unhandled exception: ${error.stack ?? error}`);
	});

	process.on('unhandledRejection', reason => {
		log.error(`tasks | unhandled promise rejection: ${reason?.stack ?? reason}`);
	});
}



// one aligned line of the banner, the label dimmed; an empty label continues the entry above
function formatBannerEntry(label, value){
	return `${BANNER_INDENT}${styleText('gray', label.padEnd(BANNER_LABEL_WIDTH))}${value}`;
}



function showStartUpDisplay(){
	const
		{version} = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8')),
		rule = styleText('gray', `${BANNER_INDENT}${BANNER_RULE}`),
		lines = [
			'',
			...BANNER_LOGO.map(logoLine => styleText('cyan', `${BANNER_INDENT}${logoLine}`)),
			'',
			`${BANNER_INDENT}${styleText('bold', BANNER_TAGLINE)}`,
			rule,
			formatBannerEntry('version', version),
			formatBannerEntry('task', styleText('bold', TASK)),
		]
	;

	if( TASK === 'start' ){
		lines.push(formatBannerEntry(
			'site',
			styleText(['cyan', 'underline'], `${PROTOCOL}://localhost:${PUBLIC_PORT}/`)
		));

		if( PROTOCOL === 'https' ){
			lines.push(formatBannerEntry(
				'',
				styleText('gray', 'the certificate is self-signed, so wave the browser warning through')
			));
		}
	}

	lines.push(rule, '');

	// no event, so no time and level: the banner stands as it is, above the task list
	log.neutral(lines.join('\n'));
}



// dist/ and the examples' copies, as one step, since the copies follow the build
async function buildLibrary(){
	const moduleNames = await buildDist();
	copyLibraryToExamples();

	return moduleNames;
}



//###[ TASK DEFINITIONS ]###############################################################################################

function build(){
	return task('building dist/', async ({setStatus, setOutput}) => {
		setStatus('building');

		const moduleNames = await buildLibrary();

		setStatus('built');
		setOutput(`${moduleNames.length} modules, copied to ${toRepositoryPath(EXAMPLES_LIBRARY_DIR)}/`);
	});
}



function generateTypes(){
	return task('generating types/', async ({setStatus, setOutput}) => {
		setStatus('generating');

		const {declarationNames, brokenModuleNames, attachedTypedefCount} = await buildTypes();

		setStatus('generated');
		setOutput(
			`${declarationNames.length} declarations in ${toRepositoryPath(TYPES_DIR)}/`
			+ ((brokenModuleNames.length > 0) ? `\n  not compiling yet, awaiting rework: ${brokenModuleNames.join(', ')}` : '')
			+ (
				(attachedTypedefCount > 0)
					? `\n  ${attachedTypedefCount} typedef doc blocks moved onto their types`
					: '\n  no typedef doc blocks left apart by TypeScript, attachTypedefDocs in tasks/types.js can go'
			)
		);
	}, {showTime : true});
}



function buildDocs(){
	return task('rendering documentation', async ({setStatus, setOutput}) => {
		setStatus('rendering');

		const documentationDir = await renderDocumentation();

		setStatus('rendered');
		setOutput(`${toRepositoryPath(documentationDir)}/`);
	}, {showTime : true});
}



function serve(server){
	return task('serving docs/', async ({setStatus, setOutput}) => {
		setStatus('starting');

		await new Promise(resolve => {
			server.init(BROWSER_SYNC_CONFIG, resolve);
		});

		setStatus('serving');
		setOutput(`${PROTOCOL}://localhost:${PUBLIC_PORT}/`);
	});
}



// The task finishes as soon as the watcher runs, and reports afterwards: tasuku animates its spinner, redrawing the
// whole list every 80ms, as long as any task is loading, so a task loading for the server's lifetime would redraw
// forever (and flicker through `docker compose up`). A finished task still redraws on setStatus() and setOutput(),
// so routine events show as a tail of recent lines in its output, and a failure as its status, plus the complete
// error in the log, kept in the scrollback. Not streamPreview, which ends with the task function, and not
// setError(), whose reset puts the task back to loading and restarts the spinner.
// Rebuilds call the build functions directly: a tasuku task per event would grow the list with every save.
function watch(server){
	return task('watching sources', async ({setStatus, setOutput}) => {
		setStatus('watching');

		const recentEvents = [];
		const fReport = message => {
			recentEvents.push(`${formatTime(new Date())}  ${message}`);
			if( recentEvents.length > WATCHER_EVENT_LINES ){
				recentEvents.shift();
			}

			// tasuku marks only the first output line with an arrow, the indent aligns the others with it
			setOutput(recentEvents.join('\n  '));
		};

		// Rebuilds run one after the other: rendering the reference empties its folder first, so two overlapping runs,
		// from saves in quick succession, would delete each other's output.
		let rebuildQueue = Promise.resolve();

		// docs/documentation/ is written by the rebuild, which reloads after it, so only the examples and the intro
		// page are watched in docs/
		new Watcher([SOURCE_DIR, EXAMPLES_DIR, path.join(DOCS_DIR, 'index.html')], WATCHER_CONFIG, (event, targetPath) => {
			if( !WATCHER_EVENTS.includes(event) ) return;

			const eventMessage = `${event}@${path.relative(ROOT_DIR, targetPath)}`;

			if( targetPath.startsWith(SOURCE_DIR) ){
				rebuildQueue = rebuildQueue.then(async () => {
					try {
						setStatus('rebuilding');
						await buildLibrary();
						await buildTypes();
						await renderDocumentation();
						fReport(
							`${eventMessage} -> rebuilt dist/, ${toRepositoryPath(TYPES_DIR)}/ and ${toRepositoryPath(DOCUMENTATION_DIR)}/,`
							+ ' reloading'
						);
						setStatus('watching');
						server.reload();
					} catch(error){
						// stay alive during development, the next save gets another try
						setStatus(styleText('red', 'failed, see the log above'));
						fReport(`${eventMessage} -> failed: ${error.message.split('\n')[0]}`);
						log.error(`${eventMessage} failed\n${error.stack ?? error.message}`);
					}
				});
			} else {
				fReport(`${eventMessage} -> reloading`);
				server.reload();
			}
		});
	});
}



//###[ SETUP ]##########################################################################################################

prepareOutputForTasuku();



//###[ TASKS ]##########################################################################################################

switch( TASK ){
	case 'build':
		showStartUpDisplay();
		await build();
		await generateTypes();
	break;

	case 'docs':
		showStartUpDisplay();
		await buildDocs();
	break;

	case 'start': {
		showStartUpDisplay();
		keepAliveOnErrors();

		const server = browserSync.create();

		// a module that does not build or document must not keep the server down, the watcher retries on the next save
		for( const fPrepare of [build, generateTypes, buildDocs] ){
			try {
				await fPrepare();
			} catch(error){
				log.error(error.message);
			}
		}

		await Promise.all([
			serve(server),
			watch(server),
		]);
	} break;

	default:
		log.error(`tasks | unknown task "${TASK}", choose one with --task=build|docs|start`);
		process.exitCode = 1;
	break;
}
