import { useBooks } from "@/hooks/useBooks"

export function useBorrowRecords() {
  const {
    enrichedBorrowRecords,
    userBorrowRecords,
    activeUserBorrowRecords,
    recentBorrowActivity,
    returnBook,
  } = useBooks()

  return {
    allBorrowRecords: enrichedBorrowRecords,
    userBorrowRecords,
    activeUserBorrowRecords,
    recentBorrowActivity,
    returnBook,
  }
}
