import { BookMarked, RotateCcw, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { BorrowStatusBadge } from "@/components/books/borrow-status-badge"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useBooks } from "@/hooks/useBooks"
import { formatDate, formatDueLabel } from "@/utils/dateUtils"

export function MyBorrowedBooks() {
  const { returnBook, userBorrowRecords } = useBooks()
  const [searchValue, setSearchValue] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const filteredRecords = useMemo(
    () =>
      userBorrowRecords.filter((record) => {
        const matchesSearch =
          record.book.title.toLowerCase().includes(searchValue.toLowerCase()) ||
          record.book.author.toLowerCase().includes(searchValue.toLowerCase())

        const recordStatus =
          selectedStatus === "dueSoon" ? record.displayStatus : record.status

        const matchesStatus =
          selectedStatus === "all" ||
          (selectedStatus === "dueSoon" && record.displayStatus === "Due Soon") ||
          (selectedStatus !== "dueSoon" && recordStatus === selectedStatus)

        return matchesSearch && matchesStatus
      }),
    [searchValue, selectedStatus, userBorrowRecords]
  )

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Track and return your borrowed books</CardTitle>
          <p className="text-sm text-muted-foreground">
            Every return updates available copies in the catalog and saves the completed record locally.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by title or author"
              className="h-11 rounded-xl bg-white/85 pl-10"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="h-11 rounded-xl border border-input bg-white/85 px-3 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
            aria-label="Filter borrowed books by status"
          >
            <option value="all">All statuses</option>
            <option value="Active">Active</option>
            <option value="dueSoon">Due Soon</option>
            <option value="Overdue">Overdue</option>
            <option value="Returned">Returned</option>
          </select>
        </CardContent>
      </Card>

      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No borrowed books match that filter"
          description="Try a different status or search term, or borrow a book from the catalog."
          icon={BookMarked}
        />
      ) : (
        <section className="grid gap-4">
          {filteredRecords.map((record) => (
            <Card
              key={record.id}
              className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl"
            >
              <CardContent className="space-y-4 p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-2xl font-semibold text-[#35281d]">{record.book.title}</p>
                      <BorrowStatusBadge status={record.displayStatus} />
                    </div>
                    <p className="text-sm text-[#6f5b46]">by {record.book.author}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-[#fbf4e8] px-3 py-1">
                        {record.book.category}
                      </Badge>
                      <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white px-3 py-1">
                        Shelf {record.book.shelfLocation}
                      </Badge>
                    </div>
                  </div>

                  <div className="rounded-[1.2rem] border border-[#eadbc7] bg-[#fcf8f2] p-4 text-sm text-[#6f5b46]">
                    <p>Borrowed: {formatDate(record.borrowDate)}</p>
                    <p className="mt-2">Due: {formatDate(record.dueDate)}</p>
                    <p className="mt-2">
                      {record.returnedDate
                        ? `Returned: ${formatDate(record.returnedDate)}`
                        : formatDueLabel(record.daysUntilDue)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {!record.returnedDate ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const result = returnBook(record.id)
                        if (!result.ok) {
                          toast.error(result.message)
                          return
                        }

                        toast.success(result.message)
                      }}
                    >
                      <RotateCcw className="size-4" />
                      Return Book
                    </Button>
                  ) : (
                    <Badge className="rounded-full bg-emerald-100 text-emerald-900">
                      Return completed
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}
