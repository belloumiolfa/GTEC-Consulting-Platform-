export interface DashboardResponse {
  basicStat: BasicStat
  courseStat: CourseStat
  topInstructors: TopInstructor[]
  newInscriptions: NewInscription[]
  recentRequests: RecentRequest[]
  earningChart: EarningChart
}

export interface BasicStat {
  students: number
  instructors: number
  courses: number
  currentCourses: number
}

export interface CourseStat {
  allCourses: number
  currentCourses: number
  futureCourses: number
}

export interface AboutStat {
  totalStudent: number
  totalInstructor: number
  totalCourse: number
}

export interface TopInstructor {
  id: number
  firstName: string
  lastName: string
  photoUrl: string
  numberOfCourses: number
}

export interface NewInscription {
  id: number
  firstName: string
  lastName: string
  enrolledCourse: string
  inscriptionDate: string
}

export interface RecentRequest {
  id: number
  firstName: string
  lastName?: string
  profession: string
  requestDate: string
}

export interface EarningChart {
  months: string[]
  earnings: number[]
}
export interface StudentCourseCount {
  enrolledCourses: number
  completedCourses: number
}
