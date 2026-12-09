// GET /api/repo-image?repo=<name>
// Redirects to the repo's social preview image. GitHub only exposes a custom
// preview in the repo page's og:image (or the GraphQL API, which needs a token),
// so read it from the page and let the CDN cache the redirect.

const OWNER = 'cosmoart'
const REPO_NAME = /^[\w.-]{1,100}$/
const ALLOWED_IMAGE_HOSTS = new Set(['repository-images.githubusercontent.com', 'opengraph.githubassets.com'])
const OG_IMAGE = /<meta\s+property="og:image"\s+content="([^"]+)"/

const fallbackImage = repo => `https://opengraph.githubassets.com/1/${OWNER}/${repo}`

async function findSocialImage (repo) {
	try {
		const res = await fetch(`https://github.com/${OWNER}/${repo}`, {
			headers: { 'User-Agent': 'portfolio-repo-image' },
			signal: AbortSignal.timeout(5000)
		})
		if (!res.ok) return null

		const match = (await res.text()).match(OG_IMAGE)
		if (!match) return null

		const url = new URL(match[1].replaceAll('&amp;', '&'))
		return ALLOWED_IMAGE_HOSTS.has(url.hostname) ? url.href : null
	} catch {
		return null
	}
}

export default async function handler (req, res) {
	const repo = new URL(req.url, 'http://localhost').searchParams.get('repo')

	if (!repo || !REPO_NAME.test(repo)) {
		res.statusCode = 400
		res.end('Invalid repo')
		return
	}

	const image = (await findSocialImage(repo)) ?? fallbackImage(repo)

	res.statusCode = 302
	res.setHeader('Location', image)
	// Browser: 1h. Vercel CDN: 1 day, then serve stale while refreshing for a week
	res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
	res.end()
}
