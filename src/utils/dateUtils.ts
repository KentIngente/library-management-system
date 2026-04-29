import type {
  BorrowDisplayStatus,
  BorrowRecord,
  BorrowRecordStatus,
} from "@/types"

const DAY_IN_MS = 1000 * 60 * 60 * 24

export function addDays(date: Date, days: number) {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + days)
  return nextDate
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function getDaysUntilDue(dueDate: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const targetDate = new Date(dueDate)
  targetDate.setHours(0, 0, 0, 0)

  return Math.round((targetDate.getTime() - today.getTime()) / DAY_IN_MS)
}

export function getDaysBetween(startDate: string, endDate: string) {
  const start = new Date(startDate)
  start.setHours(0, 0, 0, 0)

  const end = new Date(endDate)
  end.setHours(0, 0, 0, 0)

  return Math.round((end.getTime() - start.getTime()) / DAY_IN_MS)
}

export function getOverdueDaysAfterGrace(
  dueDate: string,
  returnedAt: string,
  graceDays = 1
) {
  const lateDays = Math.max(0, getDaysBetween(dueDate, returnedAt))
  return Math.max(0, lateDays - graceDays)
}

export function getBorrowRecordStatus(record: BorrowRecord): BorrowRecordStatus {
  if (record.returnedDate) {
    return "Returned"
  }

  return getDaysUntilDue(record.dueDate) < 0 ? "Overdue" : "Active"
}

export function getBorrowDisplayStatus(record: BorrowRecord): BorrowDisplayStatus {
  const status = getBorrowRecordStatus(record)

  if (status !== "Active") {
    return status
  }

  return getDaysUntilDue(record.dueDate) <= 3 ? "Due Soon" : "Active"
}

export function formatDueLabel(daysUntilDue: number) {
  if (daysUntilDue < 0) {
    const days = Math.abs(daysUntilDue)
    return `${days} day${days === 1 ? "" : "s"} overdue`
  }

  if (daysUntilDue === 0) {
    return "Due today"
  }

  if (daysUntilDue === 1) {
    return "Due tomorrow"
  }

  return `Due in ${daysUntilDue} days`
}
