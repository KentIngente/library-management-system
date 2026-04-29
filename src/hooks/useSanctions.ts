import { useBooks } from "@/hooks/useBooks"

export function useSanctions() {
  const {
    sanctions,
    currentUserSanctions,
    unpaidUserSanctions,
    resolvedUserSanctions,
    hasUnpaidPenalties,
    updateSanctionStatus,
    userStats,
  } = useBooks()

  return {
    allSanctions: sanctions,
    currentUserSanctions,
    unpaidUserSanctions,
    resolvedUserSanctions,
    hasUnpaidPenalties,
    totalUnpaidFine: userStats.totalUnpaidFine,
    updateSanctionStatus,
  }
}
