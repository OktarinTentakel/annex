import js from '@eslint/js';
import globals from 'globals';
import html from 'eslint-plugin-html';



export default [
	js.configs.recommended,
	{
		languageOptions : {
			ecmaVersion : 2023,
			sourceType : 'module',
			// deliberately narrow and read-only: every other global the library touches shows up as no-undef, which
			// keeps track of the places still to move to globalThis (window.x -> globalThis.x)
			globals : {
				globalThis : 'readonly',
				console : 'readonly',
				process : 'readonly',
			},
		},
		rules : {
			'no-var': 'error',
			'no-unused-vars' : 'warn',
			'no-useless-assignment' : 'warn',
			'no-eval' : 'off',
			'no-loop-func' : 'off',
			'no-console' : 'off',
			'no-extra-boolean-cast' : 'off',
		},
	},
	// the build and the configs run in Node and are no library code, so they get Node's globals in full
	{
		files : ['tasks.js', 'tasks/**/*.js', '*.config.js'],
		languageOptions : {
			globals : {
				...globals.node,
			},
		},
	},
	{
		files : ["**/*.html"],
		plugins : {html},
		languageOptions : {
			ecmaVersion : 2023,
			sourceType : 'script',
			globals : {
				window : 'readonly',
				console : 'readonly',
			},
		},
		rules : {
			'no-var': 'warn',
			'no-unused-vars' : 'warn',
			'no-useless-assignment' : 'warn',
			'no-console' : 'off',
		},
	},
];
