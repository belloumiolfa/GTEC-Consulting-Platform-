// instructor.model.ts
export interface Instructor {}

export interface RequestData {
  firstName: string
  lastName: string
  profession: string
  email: string
  phone: string
  resume: string
}

export interface InstructorCourse {
  title: string
  inscriptions: number
  status: string
}

export interface InstructorReview {
  id: string
  firstName: string
  lastName: string
  courseTitle: string
  rating: number
}
// ================================= responses
export interface Success<T> {
  code: number
  message: string
  entityId?: number
  data: T
}
export interface RequestResponse {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  profession: string
  status: string
  photo: string

  createdAt: string
  updatedAt: string
}

export interface Education {
  id: number
  institute: string
  title: string
}
export interface Experience {
  id: number
  company: string
  title: string
  years: string
}

export interface InstructorData {
  id: number
  firstName: string
  lastName: string
  profession: string
  email: string
  phone: string
  resume: string
  status: string
  gender: string
  address: string
  photo: string
  education: Education[]
  experiences: Experience[]
  skills: string[]
  coursesId: number[]
  courses: number
  students: number
  createdAt: string
  updatedAt: string
}
