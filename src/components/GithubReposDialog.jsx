import { useCallback, useEffect, useRef, useState } from 'react'
import projectsData from '@/assets/json/projects.js'
import { useLanguage } from '@/context/language'
import closeIcon from '@/assets/icons/close.svg'
import repoIcon from '@/assets/icons/repo.svg'
import liveIcon from '@/assets/icons/live.svg'
import '@/styles/githubRepos.css'

const GITHUB_USER = 'cosmoart'
const PROFILE_URL = `https://github.com/${GITHUB_USER}?tab=repositories`
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`
const CACHE_KEY = 'github-repos'
const SKELETON_CARDS = 6

// Repos already shown in the Projects section
const FEATURED_REPOS = new Set(
	projectsData.map(project => project.repo?.split('/').pop()?.toLowerCase()).filter(Boolean)
)

// Redirects to the repo's custom social preview, or GitHub's generated card (see api/repo-image.js)
const previewImage = name => `/api/repo-image?repo=${encodeURIComponent(name)}`

async function fetchRepos (signal) {
	const cached = sessionStorage.getItem(CACHE_KEY)
	if (cached) return JSON.parse(cached)

	const res = await fetch(API_URL, { signal, headers: { Accept: 'application/vnd.github+json' } })
	if (!res.ok) throw new Error(`GitHub API responded ${res.status}`)
	const data = await res.json()

	const repos = data
		.filter(repo => !repo.fork && !repo.archived && repo.name.toLowerCase() !== GITHUB_USER)
		.filter(repo => !FEATURED_REPOS.has(repo.name.toLowerCase()))
		.map(repo => ({
			name: repo.name,
			description: repo.description,
			url: repo.html_url,
			homepage: repo.homepage || null,
			stars: repo.stargazers_count
		}))

	sessionStorage.setItem(CACHE_KEY, JSON.stringify(repos))
	return repos
}

export default function GithubReposDialog ({ open, onClose }) {
	const { translations } = useLanguage()
	const t = translations.projects.repos
	const dialog = useRef(null)
	const [status, setStatus] = useState('loading')
	const [repos, setRepos] = useState([])
	const controller = useRef(null)
	const requested = useRef(false)

	const fetchAndStore = useCallback(() => {
		controller.current?.abort()
		controller.current = new AbortController()
		fetchRepos(controller.current.signal)
			.then(data => {
				setRepos(data)
				setStatus('success')
			})
			.catch(err => {
				if (err.name !== 'AbortError') setStatus('error')
			})
	}, [])

	function retry () {
		setStatus('loading')
		fetchAndStore()
	}

	// Show the native dialog and fetch the repos the first time it opens
	useEffect(() => {
		const el = dialog.current
		if (!open || el.open) return
		el.showModal()
		if (!requested.current) {
			requested.current = true
			fetchAndStore()
		}
	}, [open, fetchAndStore])

	useEffect(() => () => controller.current?.abort(), [])

	function handleClose () {
		const el = dialog.current
		el.classList.add('hide')
		setTimeout(() => {
			el.close()
			el.classList.remove('hide')
			onClose()
		}, 200)
	}

	function handleCancel (e) {
		// Escape: run the closing animation instead of closing instantly
		e.preventDefault()
		handleClose()
	}

	function handleClickOutside (e) {
		if (e.target === dialog.current) handleClose()
	}

	return (
		// onClose fires however the dialog closes (our animation, or the browser closing it on Escape),
		// so the parent's open state never gets stuck
		<dialog className='repos-dialog' ref={dialog} onCancel={handleCancel} onClose={onClose} onClick={handleClickOutside} aria-labelledby='repos-dialog-title'>
			<div className='repos-panel'>
				<button className='repos-close' onClick={handleClose} title={translations.close} aria-label={translations.close} data-sound='switch-off.mp3'>
					<img src={closeIcon} alt='' data-sound='switch-off.mp3' />
				</button>

				<header className='repos-header'>
					<h2 id='repos-dialog-title'>
						{t.title}
						{status === 'success' && <span className='repos-count'>{repos.length}</span>}
					</h2>
					<a className='see-more' href={PROFILE_URL} target='_blank' rel='noopener noreferrer'>
						<span>{t.profile}</span>
						<img src={liveIcon} alt='' />
					</a>
				</header>

				<div className='repos-body' aria-busy={status === 'loading'}>
					{status === 'loading' && (
						<ul className='repos-grid'>
							{Array.from({ length: SKELETON_CARDS }, (_, i) => (
								<li key={i} className='repo-card repo-card-skeleton' aria-hidden='true'>
									<div className='repo-image' />
									<div className='repo-info'>
										<span className='skeleton-line' />
										<span className='skeleton-line short' />
									</div>
								</li>
							))}
						</ul>
					)}

					{status === 'error' && (
						<div className='repos-message'>
							<p>{t.error}</p>
							<div className='repos-message-actions'>
								<button type='button' onClick={retry}>{t.retry}</button>
								<a href={PROFILE_URL} target='_blank' rel='noopener noreferrer'>{t.profile}</a>
							</div>
						</div>
					)}

					{status === 'success' && repos.length === 0 && (
						<div className='repos-message'><p>{t.empty}</p></div>
					)}

					{status === 'success' && repos.length > 0 && (
						<ul className='repos-grid'>
							{repos.map(repo => (
								<li key={repo.name} className='repo-card'>
									<a className='repo-image' href={repo.url} target='_blank' rel='noopener noreferrer' tabIndex='-1'>
										<img src={previewImage(repo.name)} alt='' loading='lazy' width='1200' height='600' />
									</a>
									<div className='repo-info'>
										<h3 className='repo-name'>
											<a href={repo.url} target='_blank' rel='noopener noreferrer'>{repo.name}</a>
										</h3>
										<p className='repo-description'>{repo.description ?? t.noDescription}</p>

										<div className='repo-footer'>
											<div className='repo-meta'>
												{repo.stars > 0 && <span className='repo-stars' title={t.stars}>★ {repo.stars}</span>}
											</div>
											<div className='repo-links'>
												<a href={repo.url} target='_blank' rel='noopener noreferrer'>
													<img src={repoIcon} alt='' />
													{translations.projects.code}
												</a>
												{repo.homepage && (
													<a className='live-link' href={repo.homepage} target='_blank' rel='noopener noreferrer'>
														<img src={liveIcon} alt='' />
														{translations.projects.live}
													</a>
												)}
											</div>
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</dialog>
	)
}
