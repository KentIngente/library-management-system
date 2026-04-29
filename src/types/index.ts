export type UserRole = "admin" | "student"

export type MembershipPlanId = "free" | "student" | "premium"

export type BookAvailabilityStatus = "Available" | "Low Stock" | "Unavailable"

export type BorrowRecordStatus = "Active" | "Overdue" | "Returned"

export type BorrowDisplayStatus = "Active" | "Due Soon" | "Overdue" | "Returned"

export type SanctionStatus = "Unpaid" | "Paid" | "Cleared"

export type PaymentMethod = "GCash" | "Maya" | "Bank Transfer" | "E-Wallet"

export type PaymentStatus = "Paid"

export interface User {
  id: string
  name: string
  fullName?: string
  email: string
  password: string
  role: UserRole
  membershipPlanId: MembershipPlanId
  membershipPlan?: string
  borrowLimit?: number
  department: string
  studentId?: string
  avatarInitials: string
  createdAt?: string
}

export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: string
  description: string
  coverImage: string
  totalCopies: number
  availableCopies: number
  shelfLocation: string
  status: BookAvailabilityStatus
}

export interface BorrowRecord {
  id: string
  userId: string
  bookId: string
  borrowDate: string
  dueDate: string
  returnedDate: string | null
}

export interface MembershipPlan {
  id: MembershipPlanId
  name: string
  borrowLimit: number
  dueDays: number
  description: string
  features: string[]
  accentClassName: string
}

export interface AuthSession {
  userId: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  fullName: string
  email: string
  password: string
  studentId?: string
  department?: string
}

export interface BookFormValues {
  title: string
  author: string
  isbn: string
  category: string
  description: string
  coverImage: string
  totalCopies: number
  shelfLocation: string
}

export interface EnrichedBorrowRecord extends BorrowRecord {
  user: User
  book: Book
  status: BorrowRecordStatus
  displayStatus: BorrowDisplayStatus
  daysUntilDue: number
}

export interface SanctionRecord {
  id: string
  userId: string
  userName: string
  bookId: string
  bookTitle: string
  dueDate: string
  returnedAt: string
  overdueDays: number
  fineAmount: number
  status: SanctionStatus
  createdAt: string
}

export interface PenaltyPaymentRecord {
  id: string
  userId: string
  sanctionId: string
  amount: number
  paymentMethod: PaymentMethod
  referenceNumber: string
  status: PaymentStatus
  paidAt: string
}

export interface PenaltyPaymentSubmission {
  sanctionId: string
  paymentMethod: PaymentMethod
  referenceNumber: string
}

export interface Recommendation {
  book: Book
  reason: string
}

export interface ActionResult {
  ok: boolean
  message: string
}
