// review.model.ts
export interface ReviewData {
  rating: number
  comment: string
  courseId: string
}

export interface ResponseData {
  rating: number
  comment: string
  reviewId: string
}

export interface Review {
  firstName: string
  lastName: string
  media: string
  title: string
  rating: number
  comment: string
}
