/**
 * ~AVA CONFIG~
 *
 * The suite runs against source/ or, with SOURCE=dist, against the minified dist/. The tests import the library as
 * #annex/<module>.js (package.json's imports), and the condition annex-dist points that to dist/, so the same tests
 * cover both without knowing which one they get.
 *
 * Single modules run by naming their files: `ava test/strings.test.*` (`make run-tests TOPIC=strings`).
 *
 * @file
 **/



const
	SOURCE = (process.env.SOURCE === 'dist') ? 'dist' : 'source',
	NODE_ARGUMENTS = (SOURCE === 'dist') ? ['--conditions=annex-dist'] : []
;

console.log(`> testing "${SOURCE}"`);



export default {
	files : ['test/*.test.{ts,js}'],
	require : ['./test/setup-dom.ts'],
	nodeArguments : NODE_ARGUMENTS,
	verbose : true,
	timeout : '60s',
	// Node runs the TypeScript tests itself, stripping their types
	extensions : ['js', 'ts'],
};
