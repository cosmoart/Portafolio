import js from '@eslint/js'
import globals from 'globals'
import neostandard from 'neostandard'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
	{ ignores: ['dist'] },
	js.configs.recommended,
	...neostandard({ noJsx: true, files: ['**/*.jsx'] }),
	react.configs.flat.recommended,
	react.configs.flat['jsx-runtime'],
	reactHooks.configs.flat['recommended-latest'],
	{
		files: ['**/*.{js,jsx}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: globals.browser,
			parserOptions: { ecmaFeatures: { jsx: true } }
		},
		settings: { react: { version: 'detect' } },
		plugins: { 'react-refresh': reactRefresh },
		rules: {
			'react-refresh/only-export-components': 'warn',
			'@stylistic/indent': [1, 'tab'],
			'@stylistic/no-tabs': 0,
			'@stylistic/jsx-quotes': [1, 'prefer-single'],
			'react/react-in-jsx-scope': 'off',
			'react/prop-types': 'off',
			'no-unused-vars': 1
		}
	}
]
