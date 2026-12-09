const START_DATE = new Date(2024, 0, 1)

export default function yearsOfExperience (now = new Date()) {
	let years = now.getFullYear() - START_DATE.getFullYear()
	if (now.getMonth() < START_DATE.getMonth()) years--
	return years
}
