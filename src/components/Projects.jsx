import projectssData from '@/assets/json/projects.js'
import { useLanguage } from '@/context/language'
import { orderArray } from '@/utils/order-array'
import { useRef, useState } from 'react'
import playSound from '@/utils/play-sound'

import repoIcon from '@/assets/icons/repo.svg'
import liveIcon from '@/assets/icons/live.svg'
import ProjectsDialog from './ProjectsDialog/ProjectsDialog'
import '@/styles/projects.css'

const DRAG_THRESHOLD = 5

export default function Projects () {
	const [currentProject, setCurrentProject] = useState(Math.floor(projectssData.length / 2))
	const { translations, language } = useLanguage()
	const orderProjects = orderArray(projectssData)
	const containerRef = useRef(null)
	const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0, pointerId: null })

	function handleProjectModal (name) {
		if (window.innerWidth < 1050) return
		setCurrentProject(orderProjects.findIndex(el => el.name === name))
		document.querySelector('.projects-dialog').showModal()
	}

	function handleWheel (e) {
		if (window.innerWidth < 1050) return
		e.preventDefault()
		document.querySelector('.projects-container').scrollBy({
			left: e.deltaY
		})
	}

	function handlePointerDown (e) {
		if (e.pointerType !== 'mouse' || e.button !== 0 || window.innerWidth < 1050) return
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
				<a className='see-more' href='https://github.com/cosmoart?tab=repositories' target='_blank' rel='noopener noreferrer'>
					<span>{translations.projects.more}</span>
					<img src={liveIcon} alt='' />
				</a>
			</div>

			<div
				className='projects-container'
				ref={containerRef}
				onWheel={handleWheel}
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
		</section >
	)
}
