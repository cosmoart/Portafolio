import projectssData from '@/assets/json/projects.js'
import { useLanguage } from '@/context/language'
import { orderArray } from '@/utils/order-array'
import { useEffect, useRef, useState } from 'react'
import playSound from '@/utils/play-sound'

import repoIcon from '@/assets/icons/repo.svg'
import liveIcon from '@/assets/icons/live.svg'
import ProjectsDialog from './ProjectsDialog/ProjectsDialog'
import GithubReposDialog from './GithubReposDialog'
import '@/styles/projects.css'

const DRAG_THRESHOLD = 5
const WHEEL_EASE = 0.2

export default function Projects () {
	const [currentProject, setCurrentProject] = useState(Math.floor(projectssData.length / 2))
	const { translations, language } = useLanguage()
	const orderProjects = orderArray(projectssData)
	const [reposOpen, setReposOpen] = useState(false)
	const containerRef = useRef(null)
	const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0, pointerId: null })
	const wheelAnim = useRef({ current: 0, target: 0, raf: null })

	// Open the repos dialog; keep the GitHub link for ctrl/cmd/middle clicks
	function handleOpenRepos (e) {
		if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return
		e.preventDefault()
		setReposOpen(true)
	}

	function handleProjectModal (name) {
		if (window.innerWidth < 1050) return
		setCurrentProject(orderProjects.findIndex(el => el.name === name))
		document.querySelector('.projects-dialog').showModal()
	}

	// Wheel scrolling: accumulate every wheel tick into a target and ease towards it,
	// so fast wheel spins add up instead of restarting a smooth-scroll animation.
	// Registered natively because React's onWheel is passive and can't preventDefault.
	useEffect(() => {
		const el = containerRef.current
		const anim = wheelAnim.current

		function step () {
			const diff = anim.target - anim.current
			if (Math.abs(diff) < 0.5) {
				el.scrollLeft = anim.target
				anim.raf = null
				return
			}
			anim.current += diff * WHEEL_EASE
			el.scrollLeft = anim.current
			anim.raf = requestAnimationFrame(step)
		}

		function onWheel (e) {
			if (window.innerWidth < 1050) return
			// Let native horizontal scrolling (trackpads, shift+wheel) work as usual
			if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
			e.preventDefault()

			const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
			const max = el.scrollWidth - el.clientWidth
			if (!anim.raf) {
				anim.current = el.scrollLeft
				anim.target = el.scrollLeft
			}
			anim.target = Math.max(0, Math.min(max, anim.target + delta))
			if (!anim.raf) anim.raf = requestAnimationFrame(step)
		}

		el.addEventListener('wheel', onWheel, { passive: false })
		return () => {
			el.removeEventListener('wheel', onWheel)
			if (anim.raf) cancelAnimationFrame(anim.raf)
			anim.raf = null
		}
	}, [])

	function handlePointerDown (e) {
		if (e.pointerType !== 'mouse' || e.button !== 0 || window.innerWidth < 1050) return
		if (wheelAnim.current.raf) {
			cancelAnimationFrame(wheelAnim.current.raf)
			wheelAnim.current.raf = null
		}
		drag.current = { active: true, moved: false, startX: e.clientX, startScroll: containerRef.current.scrollLeft, pointerId: e.pointerId }
	}

	function handlePointerMove (e) {
		const state = drag.current
		if (!state.active) return
		const dx = e.clientX - state.startX
		if (!state.moved) {
			if (Math.abs(dx) < DRAG_THRESHOLD) return
			state.moved = true
			containerRef.current.classList.add('dragging')
			containerRef.current.setPointerCapture(state.pointerId)
		}
		containerRef.current.scrollLeft = state.startScroll - dx
	}

	function handlePointerUp () {
		if (!drag.current.active) return
		drag.current.active = false
		containerRef.current.classList.remove('dragging')
	}

	// Avoid opening the project modal when the click ends a drag
	function handleClickCapture (e) {
		if (!drag.current.moved) return
		e.preventDefault()
		e.stopPropagation()
		drag.current.moved = false
	}

	return (
		<section className='section projects'>
			<div className='wave'></div>

			<div className='projects-title'>
				<h2 >{translations.projects.title}</h2>
				<a
					className='see-more'
					href='https://github.com/cosmoart?tab=repositories'
					target='_blank'
					rel='noopener noreferrer'
					aria-haspopup='dialog'
					onClick={handleOpenRepos}
				>
					<span>{translations.projects.more}</span>
					<img src={liveIcon} alt='' />
				</a>
			</div>

			<div
				className='projects-container'
				ref={containerRef}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				onPointerCancel={handlePointerUp}
				onClickCapture={handleClickCapture}
				onDragStart={e => e.preventDefault()}
			>
				{projectssData.map((project, index) => {
					return (
						<article className='project' key={index} onClick={() => handleProjectModal(project.name)} onMouseEnter={() => playSound('hover.ogg', 0.02)} tabIndex='0'
							style={{ '--animation-delay': `${index * 0.1}s` }}>
							<div className='image-container'>
								<img src={project.poster} alt={project.name} />
								<div className='project-viewmore'>{translations.projects.more}</div>
							</div>
							<div className='project-info'>
								<h3 className='project-title'>{project.name}</h3>
								<p className='project-description'>{project.description.short[language]}</p>
								<p className='project-links'>
									{
										project.repo && (
											<a href={project.repo} target='_blank' rel='noopener noreferrer'>
												<img src={repoIcon} alt='Repository' />
												{translations.projects.code}
											</a>
										)
									}
									{
										project.live && (
											<a href={project.live} target='_blank' rel='noopener noreferrer'>
												<img src={liveIcon} alt='Go to project' />
												{translations.projects.live}
											</a>
										)
									}
								</p>
							</div>
						</article>
					)
				})}
			</div>

			<ProjectsDialog currentProject={currentProject} setCurrentProject={setCurrentProject} />
			<GithubReposDialog open={reposOpen} onClose={() => setReposOpen(false)} />
		</section >
	)
}
