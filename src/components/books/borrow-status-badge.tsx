import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BorrowDisplayStatus, BorrowRecordStatus } from "@/types"

const statusStyles: Record<BorrowDisplayStatus | BorrowRecordStatus, string> = {
  Active: "border-sky-200 bg-sky-50 text-sky-900",
  "Due Soon": "border-amber-200 bg-amber-50 text-amber-900",
  Overdue: "border-rose-200 bg-rose-50 text-rose-900",
  Returned: "border-emerald-200 bg-emerald-50 text-emerald-800",
}

interface BorrowStatusBadgeProps {
  status: BorrowDisplayStatus | BorrowRecordStatus
}

export function BorrowStatusBadge({ status }: BorrowStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn("rounded-full px-2.5 py-1", statusStyles[status])}>
      {status}
    </Badge>
  )
}
