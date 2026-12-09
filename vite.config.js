import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import yearsOfExperience from './src/utils/years-of-experience.js'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		react(),
		{
			name: 'years-of-experience',
			transformIndexHtml: html => html.replaceAll('%YEARS_OF_EXPERIENCE%', yearsOfExperience())
		}
	],
	resolve: {
		caseSensitive: true,
		alias: {
			'@': '/src'
		}
	}
})
