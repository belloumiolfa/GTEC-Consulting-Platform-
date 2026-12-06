export interface StudentData {
  id: number
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  phone?: string | null
  location?: string | null
  resume?: string | null
  photo?: File | null
  education?: string[]
  facebook?: string | null
  instagram?: string | null
  twitter?: string | null
  youtube?: string | null
}

// responses
export interface Success<T = unknown> {
  code: number
  message: string
  entityId?: number
  data?: T
}
export interface StudentInfo {
  id?: number
  firstName: string
  lastName: string
  location: string
  photo: string
  email: string
  payment: number
  status: string
  courseProgress: number | null
  joinedAt: string | null // ISO from backend; display with date pipe
  totalCourses: number
  createdAt: Date
  updatedAt: Date
}
export interface Enrollement {
  studentId?: number
  firstName: string
  lastName: string
  location: string
  photo: string
  email: string
  amountPaid: number
  enrollmentStatus: string
  courseId: number
  courseTitle: String
  courseProgress: number

  joinedAt: Date
}
export interface StudentProfile {
  id: number
  firstName: string | null
  lastName: string | null
  email: string | null
  phone: string | null
  photo: string | null
  location: string | null
  resume: string | null
  education: string[]
  facebook?: string | null
  instagram?: string | null
  twitter?: string | null
  youtube?: string | null
}

export interface StudentEnrollements {
  id?: number
  status: string

  courseId: number
  courseTitle: String
  coursePhoto: string
  courseProgress: number

  totalLessons: number
  completedLessons: number
  joinedAt: Date
}
