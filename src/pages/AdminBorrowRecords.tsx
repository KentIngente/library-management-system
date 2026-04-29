import { ClipboardList, RotateCcw, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { BorrowStatusBadge } from "@/components/books/borrow-status-badge"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useBorrowRecords } from "@/hooks/useBorrowRecords"
import { formatDate } from "@/utils/dateUtils"

export function AdminBorrowRecords() {
  const { allBorrowRecords, returnBook } = useBorrowRecords()
  const [searchValue, setSearchValue] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const filteredRecords = useMemo(
    () =>
      allBorrowRecords.filter((record) => {
        const matchesSearch =
          record.user.name.toLowerCase().includes(searchValue.toLowerCase()) ||
          record.book.title.toLowerCase().includes(searchValue.toLowerCase())
        const matchesStatus = selectedStatus === "all" || record.status === selectedStatus

        return matchesSearch && matchesStatus
      }),
    [allBorrowRecords, searchValue, selectedStatus]
  )

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Review all borrow records</CardTitle>
          <p className="text-sm text-muted-foreground">
            Search by borrower or title, then mark books as returned when they come back.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by borrower or book title"
              className="h-11 rounded-xl bg-white/85 pl-10"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="h-11 rounded-xl border border-input bg-white/85 px-3 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
            aria-label="Filter by record status"
          >
            <option value="all">All statuses</option>
            <option value="Active">Active</option>
            <option value="Overdue">Overdue</option>
            <option value="Returned">Returned</option>
          </select>
        </CardContent>
      </Card>

      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No borrow records found"
          description="Try a different search term or status filter."
          icon={ClipboardList}
        />
      ) : (
        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[#eadbc7] bg-[#faf4e9] text-[#6b5135]">
                <tr>
                  <th className="px-5 py-4 font-medium">Borrower</th>
                  <th className="px-5 py-4 font-medium">Book</th>
                  <th className="px-5 py-4 font-medium">Borrow Date</th>
                  <th className="px-5 py-4 font-medium">Due Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-[#f1e7d8] last:border-b-0">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-[#35281d]">{record.user.name}</p>
                        <p className="text-xs text-muted-foreground">{record.user.department}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-[#35281d]">{record.book.title}</p>
                        <p className="text-xs text-muted-foreground">{record.book.category}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#6f5b46]">{formatDate(record.borrowDate)}</td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <p className="text-[#6f5b46]">{formatDate(record.dueDate)}</p>
                        {record.returnedDate ? (
                          <p className="text-xs text-muted-foreground">
                            Returned {formatDate(record.returnedDate)}
                          </p>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <BorrowStatusBadge status={record.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        {record.status === "Returned" ? (
                          <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white px-3 py-1">
                            Completed
                          </Badge>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const result = returnBook(record.id)
                              if (!result.ok) {
                                toast.error(result.message)
                                return
                              }

                              toast.success(result.message)
                            }}
                          >
                            <RotateCcw className="size-3.5" />
                            Mark Returned
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
