export interface AddToCartRequest {
  courseId: number
}

export interface CartItemDto {
  id: number
  courseId: number
  courseTitle: string
  quantity: number
  unitPrice: number
}

export interface CartDto {
  id: number
  studentId: number
  status: string
  createdAt: string
  updatedAt: string
  items: CartItemDto[]
  subtotal: number
  itemCount: number
}
