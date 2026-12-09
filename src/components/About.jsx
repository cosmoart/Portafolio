import { useLanguage } from '@/context/language'
import yearsOfExperience from '@/utils/years-of-experience'
import '@/styles/about.css'

export default function About () {
	const { translations } = useLanguage()
	const description = translations.about.description.replace('{years}', yearsOfExperience())

	return (
		<section className='section about'>
			<h2>{translations.about.title}</h2>
			<p dangerouslySetInnerHTML={{ __html: description }}></p>
		</section>
	)
}
