type MyCourseType = {
  title: string
  image: string
  progress: number
  lessons_completed: number
  total_lessons: number
}
export const MyCourses: MyCourseType[] = [
  {
    title: 'Masterclass en design graphique',
    image: 'assets/images/courses/4by3/08.jpg',
    progress: 85,
    total_lessons: 56,
    lessons_completed: 40,
  },
  {
    title: 'Deep Learning avec React Native',
    image: 'assets/images/courses/4by3/03.jpg',
    progress: 100,
    total_lessons: 42,
    lessons_completed: 42,
  },
  {
    title: 'Créer des sites responsive avec HTML',
    image: 'assets/images/courses/4by3/05.jpg',
    progress: 60,
    total_lessons: 28,
    lessons_completed: 12,
  },
  {
    title: 'Angular – Guide complet',
    image: 'assets/images/courses/4by3/01.jpg',
    progress: 40,
    total_lessons: 32,
    lessons_completed: 18,
  },
  {
    title: 'Bootstrap 5 depuis zéro',
    image: 'assets/images/courses/4by3/02.jpg',
    progress: 90,
    total_lessons: 16,
    lessons_completed: 14,
  },
  {
    title: 'Masterclass en marketing digital',
    image: 'assets/images/courses/4by3/02.jpg',
    progress: 90,
    total_lessons: 16,
    lessons_completed: 14,
  },
]
