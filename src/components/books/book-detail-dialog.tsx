import { BookOpenText, MapPin, Package2 } from "lucide-react"
import { toast } from "sonner"

import { BookCover } from "@/components/books/book-cover"
import { BookStatusBadge } from "@/components/books/book-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ActionResult, Book } from "@/types"

interface BookDetailDialogProps {
  book: Book | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onBorrow: (bookId: string) => ActionResult
  disableBorrow?: boolean
  borrowDisabledMessage?: string
  alreadyBorrowed?: boolean
}

export function BookDetailDialog({
  book,
  open,
  onOpenChange,
  onBorrow,
  disableBorrow = false,
  borrowDisabledMessage,
  alreadyBorrowed = false,
}: BookDetailDialogProps) {
  if (!book) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-1rem)] overflow-hidden rounded-[1.6rem] bg-[#fffdf9] p-0 sm:max-w-5xl">
        <div className="grid gap-0 lg:grid-cols-[minmax(260px,300px)_minmax(0,1fr)]">
          <div className="bg-[#f5ecdf] p-5">
            <BookCover
              title={book.title}
              category={book.category}
              coverImage={book.coverImage}
              className="min-h-[300px] lg:min-h-[560px]"
            />
          </div>

          <div className="min-w-0 p-5 md:p-6">
            <DialogHeader className="space-y-4 p-0">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-[#fbf4e8] px-3 py-1">
                  {book.category}
                </Badge>
                <BookStatusBadge status={book.status} />
              </div>

              <div className="space-y-2">
                <DialogTitle className="text-3xl leading-tight md:text-4xl">
                  {book.title}
                </DialogTitle>
                <DialogDescription className="text-base text-[#6d5942]">
                  by {book.author}
                </DialogDescription>
              </div>
            </DialogHeader>

            <div className="mt-6 space-y-5">
              <p className="text-sm leading-7 text-[#5c4a38]">{book.description}</p>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-[1.2rem] border border-[#eadbc7] bg-[#faf4e9] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#6d5942]">
                    <BookOpenText className="size-4" />
                    ISBN
                  </div>
                  <p className="mt-2 break-words text-sm text-[#3b2d21]">{book.isbn}</p>
                </div>
                <div className="rounded-[1.2rem] border border-[#eadbc7] bg-[#faf4e9] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#6d5942]">
                    <MapPin className="size-4" />
                    Shelf
                  </div>
                  <p className="mt-2 text-sm text-[#3b2d21]">{book.shelfLocation}</p>
                </div>
                <div className="rounded-[1.2rem] border border-[#eadbc7] bg-[#faf4e9] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#6d5942]">
                    <Package2 className="size-4" />
                    Copies
                  </div>
                  <p className="mt-2 text-sm text-[#3b2d21]">
                    {book.availableCopies} available of {book.totalCopies}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  type="button"
                  className="w-full sm:w-auto"
                  disabled={disableBorrow || alreadyBorrowed || book.availableCopies === 0}
                  onClick={() => {
                    const result = onBorrow(book.id)
                    if (!result.ok) {
                      toast.error(result.message)
                      return
                    }

                    toast.success(result.message)
                    onOpenChange(false)
                  }}
                >
                  {alreadyBorrowed ? "Already Borrowed" : "Borrow This Book"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => onOpenChange(false)}
                >
                  Close
                </Button>
              </div>

              {borrowDisabledMessage && !alreadyBorrowed && book.availableCopies > 0 ? (
                <p className="text-sm text-rose-900">{borrowDisabledMessage}</p>
              ) : null}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
