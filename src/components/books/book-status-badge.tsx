import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BookAvailabilityStatus } from "@/types"

const statusStyles: Record<BookAvailabilityStatus, string> = {
  Available: "border-emerald-200 bg-emerald-50 text-emerald-800",
  "Low Stock": "border-amber-200 bg-amber-50 text-amber-900",
  Unavailable: "border-rose-200 bg-rose-50 text-rose-900",
}

interface BookStatusBadgeProps {
  status: BookAvailabilityStatus
}

export function BookStatusBadge({ status }: BookStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn("rounded-full px-2.5 py-1", statusStyles[status])}>
      {status}
    </Badge>
  )
}
