import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import yearsOfExperience from './src/utils/years-of-experience.js'
import repoImage from './api/repo-image.js'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		react(),
		{
			name: 'years-of-experience',
			transformIndexHtml: html => html.replaceAll('%YEARS_OF_EXPERIENCE%', yearsOfExperience())
		},
		{
			// Serve the Vercel function locally during `npm run dev`
			name: 'api-repo-image',
			configureServer: server => {
				server.middlewares.use('/api/repo-image', (req, res) => repoImage(req, res))
			}
		}
	],
	resolve: {
		caseSensitive: true,
		alias: {
			'@': '/src'
		}
	}
})
