import { InstructorData } from './instructor.model'

// ***************************************************************** REQUESTS *****************************************************************
export interface ceatedCourse {
  id?: number // optional
  courseData: CourseData
  courseInfos: CourseInfo
  mediaList: MediaData[]
  chapters: ChapterData[]
  questions: QuestionData[]
}

export interface CourseData {
  title: string
  shortDescription: string
  category: string
  level: string
  languages: string[]
  featured: boolean
  places: number
  price: number
  discount?: number
  description: string
  instructor: number
  courseType: string
  startDate: Date
}
export interface ChapterData {
  id: number
  name: string
  description?: string
  lessons: LessonData[]
}
export interface CourseInfo {
  keywords: string[]
  msgToReview: string
}
export interface LessonData {
  id?: number
  title: string
  content: string
  duration: number
  access: boolean
  mediaType: 'link' | 'image' | 'video'
  mediaUrl?: string // required for "link"
  mediaFile?: File | null // required for "image" or "video"
}
export interface MediaData {
  id?: number // optional
  type: 'image' | 'video' | 'link'
  title: string
  file?: File
  fileKey?: string
  link?: string
}
export interface QuestionData {
  id?: number // optional
  content: string
  answer: string
}
// ***************************************************************** RESPONCES *****************************************************************
export interface Course {
  id?: number // optional
  courseData?: CourseResponse | undefined
  mediaList?: MediaResponse[] | undefined
  chapters?: ChapterResponse[] | undefined
  questions?: QuestionResponse[] | undefined
  courseInfos?: CourseInfoResponse | undefined
  createdAt?: string
  updatedAt?: string
}

export type Success<T> = {
  code: number
  message: string
  entityId: number
  data: T
}

export interface ChapterResponse {
  id: number
  name: string
  description: string
  orderNumber: number
  lessons?: LessonResponse[]
  createdAt: string // ISO date string format from Timestamp
  updatedAt: string // ISO date string format from Timestamp
}
export interface CourseResponse {
  title: string
  shortDescription: string
  category: string
  level: string
  languages: string[]
  featured: boolean
  future: boolean
  places: number
  price: number | null
  discount: number | null
  description: string
  instructor: InstructorData | null
  students: number[] | null
  startDate: any
  courseType: string
}

export interface MediaResponse {
  id: number
  type: string
  url: string
  title: string
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}

export interface LessonResponse {
  id: number
  title: string
  content: string
  duration: number
  orderNumber: number
  media?: MediaResponse | undefined
  access: boolean
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}

export interface QuestionResponse {
  id: number
  content: string
  answer: string
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}
export interface CourseInfoResponse {
  keywords: string[]
  msgToReview: string
}
export interface Demand {
  name: string
  email: string
  phone: string
  description: string

  createdAt?: string
}

// **************************************************************** GETTERS

export interface CourseInDashboard {
  id: number
  image: string
  title: string
  instructor: InstructorData
  category: string
  level: string
  price: number
  featured: boolean
  createdAt: string
  updatedAt: string
}
