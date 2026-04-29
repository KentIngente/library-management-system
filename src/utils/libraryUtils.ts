import type {
  Book,
  BookAvailabilityStatus,
  BorrowRecord,
  EnrichedBorrowRecord,
  MembershipPlan,
  Recommendation,
  User,
} from "@/types"
import {
  getBorrowDisplayStatus,
  getBorrowRecordStatus,
  getDaysUntilDue,
} from "@/utils/dateUtils"

export function getBookStatus(
  availableCopies: number,
  totalCopies: number
): BookAvailabilityStatus {
  if (availableCopies <= 0) {
    return "Unavailable"
  }

  if (availableCopies <= Math.max(1, Math.ceil(totalCopies * 0.25))) {
    return "Low Stock"
  }

  return "Available"
}

export function withBookStatus(book: Omit<Book, "status"> | Book): Book {
  return {
    ...book,
    status: getBookStatus(book.availableCopies, book.totalCopies),
  }
}

export function getCategories(books: Book[]) {
  return [...new Set(books.map((book) => book.category))].sort()
}

export function enrichBorrowRecords(
  borrowRecords: BorrowRecord[],
  books: Book[],
  users: User[]
) {
  return borrowRecords
    .flatMap<EnrichedBorrowRecord>((record) => {
      const book = books.find((item) => item.id === record.bookId)
      const user = users.find((item) => item.id === record.userId)

      if (!book || !user) {
        return []
      }

      return [
        {
          ...record,
          book,
          user,
          daysUntilDue: getDaysUntilDue(record.dueDate),
          status: getBorrowRecordStatus(record),
          displayStatus: getBorrowDisplayStatus(record),
        },
      ]
    })
    .sort((left, right) => new Date(right.borrowDate).getTime() - new Date(left.borrowDate).getTime())
}

export function getMostBorrowedCategories(records: EnrichedBorrowRecord[]) {
  const counts = records.reduce<Record<string, number>>((accumulator, record) => {
    accumulator[record.book.category] = (accumulator[record.book.category] ?? 0) + 1
    return accumulator
  }, {})

  return Object.entries(counts)
    .sort((left, right) => right[1] - left[1])
    .map(([category, count]) => ({ category, count }))
}

export function getUserFavoriteCategory(records: EnrichedBorrowRecord[]) {
  return getMostBorrowedCategories(records)[0]?.category ?? "Technology"
}

export function getRecommendations(
  user: User,
  books: Book[],
  records: EnrichedBorrowRecord[],
  popularCategories: { category: string; count: number }[]
): Recommendation[] {
  const borrowedBookIds = new Set(
    records.filter((record) => record.userId === user.id).map((record) => record.bookId)
  )
  const userRecords = records.filter((record) => record.userId === user.id)
  const favoriteCategory = getUserFavoriteCategory(userRecords)
  const fallbackCategory = popularCategories[0]?.category ?? "Technology"
  const targetCategory = userRecords.length > 0 ? favoriteCategory : fallbackCategory

  return books
    .filter((book) => !borrowedBookIds.has(book.id) && book.availableCopies > 0)
    .sort((left, right) => {
      const leftScore =
        Number(left.category === targetCategory) +
        Number(left.status === "Available") +
        left.availableCopies
      const rightScore =
        Number(right.category === targetCategory) +
        Number(right.status === "Available") +
        right.availableCopies

      return rightScore - leftScore
    })
    .slice(0, 4)
    .map((book) => ({
      book,
      reason:
        userRecords.length > 0
          ? `Recommended because you like ${targetCategory} books.`
          : `Recommended because ${targetCategory} titles are popular with readers.`,
    }))
}

export function getPlanById(plans: MembershipPlan[], planId: User["membershipPlanId"]) {
  return plans.find((plan) => plan.id === planId) ?? plans[1]
}
