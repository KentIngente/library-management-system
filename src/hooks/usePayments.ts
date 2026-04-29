import { useBooks } from "@/hooks/useBooks"

export function usePayments() {
  const { payments, sanctions, currentUserPayments, submitPenaltyPayment } = useBooks()

  return {
    allPayments: payments,
    allSanctions: sanctions,
    currentUserPayments,
    submitPenaltyPayment,
  }
}
