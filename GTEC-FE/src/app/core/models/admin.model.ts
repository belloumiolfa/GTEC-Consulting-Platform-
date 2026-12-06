// admin.model.ts
export interface AdminMetrics {
  finishedCourses: number
  enrolledCourses: number
  inProgressCourses: number
  totalLessons: number
}

export interface Earnings {
  total: number
  monthly: number[]
  currency: string
}
