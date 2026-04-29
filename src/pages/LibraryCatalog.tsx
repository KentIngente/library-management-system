import { BadgeAlert, LibraryBig, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { BookDetailDialog } from "@/components/books/book-detail-dialog"
import { CatalogBookCard } from "@/components/books/catalog-book-card"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useBooks } from "@/hooks/useBooks"
import { cn } from "@/lib/utils"
import type { Book } from "@/types"
import { Link } from "react-router-dom"
import { formatCurrencyPHP } from "@/utils/formatters"

export function LibraryCatalog() {
  const {
    activePlan,
    books,
    borrowBook,
    categories,
    hasUnpaidPenalties,
    userStats,
    userBorrowRecords,
  } = useBooks()
  const [searchValue, setSearchValue] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)

  const borrowDisabledMessage = hasUnpaidPenalties
    ? "You have unpaid penalties. Please settle them before borrowing again."
    : userStats.remainingSlots === 0
      ? `You have reached your ${activePlan.name} borrowing limit.`
      : undefined

  const activeBorrowedBookIds = new Set(
    userBorrowRecords.filter((record) => !record.returnedDate).map((record) => record.bookId)
  )

  const filteredBooks = useMemo(
    () =>
      books
        .filter((book) => {
          const matchesSearch =
            book.title.toLowerCase().includes(searchValue.toLowerCase()) ||
            book.author.toLowerCase().includes(searchValue.toLowerCase()) ||
            book.category.toLowerCase().includes(searchValue.toLowerCase())
          const matchesCategory =
            selectedCategory === "all" || book.category === selectedCategory

          return matchesSearch && matchesCategory
        })
        .sort((left, right) => {
          if (left.availableCopies !== right.availableCopies) {
            return right.availableCopies - left.availableCopies
          }

          return left.title.localeCompare(right.title)
        }),
    [books, searchValue, selectedCategory]
  )

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-4">
            <Badge variant="outline" className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1">
              Working Catalog Experience
            </Badge>
            <div className="space-y-3">
              <h3 className="text-4xl leading-tight md:text-5xl">
                Search, explore, and borrow with real demo logic.
              </h3>
              <p className="max-w-2xl text-sm text-[#6c5842] md:text-base">
                Borrowing reduces available copies instantly, creates a borrow record, and
                respects the active membership limit stored in localStorage.
              </p>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-[#e8d7c2] bg-[#faf4ea] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
              Borrowing status
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Plan limit</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {userStats.activeLoans}/{activePlan.borrowLimit}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Catalog size</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">{books.length} titles</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {hasUnpaidPenalties ? (
        <Card className="border-rose-200 bg-rose-50/90 shadow-[0_20px_55px_rgba(190,80,80,0.08)] backdrop-blur-xl">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-900">
                <BadgeAlert className="size-5" />
              </div>
              <div>
                <p className="text-lg font-semibold text-rose-950">
                  You have unpaid penalties. Please settle them before borrowing again.
                </p>
                <p className="mt-1 text-sm text-rose-900">
                  Unpaid total: {formatCurrencyPHP(userStats.totalUnpaidFine)} across{" "}
                  {userStats.unpaidPenaltyCount} sanction
                  {userStats.unpaidPenaltyCount === 1 ? "" : "s"}.
                </p>
              </div>
            </div>
            <Link
              to="/penalties"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full border-rose-200 bg-white text-rose-950 hover:bg-rose-100"
              )}
            >
              Review penalties
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-4 p-6 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by title, author, or category"
              className="h-11 rounded-xl bg-white/85 pl-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="h-11 rounded-xl border border-input bg-white/85 px-3 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
            aria-label="Filter catalog by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {filteredBooks.length === 0 ? (
        <EmptyState
          title="No books found"
          description="Try another title, author, or category filter to reopen the catalog view."
          icon={LibraryBig}
        />
      ) : (
        <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredBooks.map((book) => (
            <CatalogBookCard
              key={book.id}
              book={book}
              alreadyBorrowed={activeBorrowedBookIds.has(book.id)}
              borrowDisabled={Boolean(borrowDisabledMessage)}
              borrowDisabledMessage={borrowDisabledMessage}
              onViewDetails={setSelectedBook}
              onBorrow={borrowBook}
            />
          ))}
        </section>
      )}

      <BookDetailDialog
        book={selectedBook}
        open={Boolean(selectedBook)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedBook(null)
          }
        }}
        onBorrow={borrowBook}
        disableBorrow={Boolean(borrowDisabledMessage)}
        borrowDisabledMessage={borrowDisabledMessage}
        alreadyBorrowed={selectedBook ? activeBorrowedBookIds.has(selectedBook.id) : false}
      />
    </div>
  )
}
