import { BookOpenText, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { BookCover } from "@/components/books/book-cover"
import { BookStatusBadge } from "@/components/books/book-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import type { ActionResult, Book } from "@/types"

interface CatalogBookCardProps {
  book: Book
  alreadyBorrowed: boolean
  borrowDisabled?: boolean
  borrowDisabledMessage?: string
  onViewDetails: (book: Book) => void
  onBorrow: (bookId: string) => ActionResult
}

export function CatalogBookCard({
  book,
  alreadyBorrowed,
  borrowDisabled = false,
  borrowDisabledMessage,
  onBorrow,
  onViewDetails,
}: CatalogBookCardProps) {
  return (
    <Card className="overflow-hidden border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1">
      <CardContent className="space-y-4 p-4">
        <div className="h-56">
          <BookCover title={book.title} category={book.category} coverImage={book.coverImage} />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-[#fbf4e8] px-3 py-1">
              {book.category}
            </Badge>
            <BookStatusBadge status={book.status} />
            {alreadyBorrowed ? (
              <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white px-3 py-1">
                Borrowed
              </Badge>
            ) : null}
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl leading-tight">{book.title}</h3>
            <p className="text-sm font-medium text-[#6d5942]">by {book.author}</p>
            <p className="line-clamp-3 text-sm text-muted-foreground">{book.description}</p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#7a654e]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpenText className="size-3.5" />
              {book.shelfLocation}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5" />
              {book.availableCopies}/{book.totalCopies} copies
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex gap-3 border-t border-[#f0e5d6] bg-[#fcf8f2]">
        <div className="w-full space-y-3">
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onViewDetails(book)}>
              View Details
            </Button>
            <Button
              type="button"
              className="flex-1"
              disabled={borrowDisabled || alreadyBorrowed || book.availableCopies === 0}
              onClick={() => {
                const result = onBorrow(book.id)
                if (!result.ok) {
                  toast.error(result.message)
                  return
                }

                toast.success(result.message)
              }}
            >
              {alreadyBorrowed ? "Borrowed" : "Borrow"}
            </Button>
          </div>

          {borrowDisabledMessage && !alreadyBorrowed && book.availableCopies > 0 ? (
            <p className="text-xs text-rose-900">{borrowDisabledMessage}</p>
          ) : null}
        </div>
      </CardFooter>
    </Card>
  )
}
