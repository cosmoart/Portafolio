import { useEffect, useRef, useState } from 'react'
import { HexColorInput, HexColorPicker } from 'react-colorful'
import '@/styles/logo.css'
import LogoImg from '@/assets/logo.svg'

const DEFAULT_COLOR = '#713dff'
const PRESET_COLORS = ['#713dff', '#2568ff', '#00b37e', '#ff8a00', '#ff3d7f', '#e11d48']

export default function Logo () {
	const [color, setColor] = useState(DEFAULT_COLOR)
	const [open, setOpen] = useState(false)
	const rootRef = useRef(null)
	const triggerRef = useRef(null)

	useEffect(() => {
		document.documentElement.style.setProperty('--primary-color', color)
	}, [color])

	// Close on click outside or Escape
	useEffect(() => {
		if (!open) return

		function onPointerDown (e) {
			if (!rootRef.current.contains(e.target)) setOpen(false)
		}

		function onKeyDown (e) {
			if (e.key !== 'Escape') return
			setOpen(false)
			triggerRef.current.focus()
		}

		document.addEventListener('pointerdown', onPointerDown)
		document.addEventListener('keydown', onKeyDown)
		return () => {
			document.removeEventListener('pointerdown', onPointerDown)
			document.removeEventListener('keydown', onKeyDown)
		}
	}, [open])

	return (
		<div className='section logo' ref={rootRef}>
			<button
				type='button'
				className='color-picker'
				aria-label='Main color'
				aria-haspopup='dialog'
				aria-expanded={open}
				onClick={() => setOpen(o => !o)}
				ref={triggerRef}
				data-sound='bite.mp3'
			/>
			<div className='logo-border'></div>
			<img src={LogoImg} alt='' />

			{open && (
				<div className='color-popover' role='dialog' aria-label='Main color'>
					<HexColorPicker color={color} onChange={setColor} />

					<div className='color-popover-hex'>
						<span className='color-popover-preview' style={{ background: color }} />
						<HexColorInput color={color} onChange={setColor} prefixed aria-label='Hex color' />
					</div>

					<ul className='color-popover-presets'>
						{PRESET_COLORS.map(preset => (
							<li key={preset}>
								<button
									type='button'
									aria-label={preset}
									aria-pressed={preset === color}
									style={{ '--swatch': preset }}
									onClick={() => setColor(preset)}
								/>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	)
}
