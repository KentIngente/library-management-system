import { Edit3, LibraryBig, Plus, Search, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { BookFormDialog } from "@/components/books/book-form-dialog"
import { BookStatusBadge } from "@/components/books/book-status-badge"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useBooks } from "@/hooks/useBooks"
import type { Book } from "@/types"

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-white/85 px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"

export function AdminBooks() {
  const { addBook, books, categories, deleteBook, updateBook } = useBooks()
  const [searchValue, setSearchValue] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)

  const filteredBooks = useMemo(
    () =>
      books
        .filter((book) => {
          const matchesSearch =
            book.title.toLowerCase().includes(searchValue.toLowerCase()) ||
            book.author.toLowerCase().includes(searchValue.toLowerCase()) ||
            book.isbn.toLowerCase().includes(searchValue.toLowerCase())
          const matchesCategory =
            selectedCategory === "all" || book.category === selectedCategory
          const matchesStatus = selectedStatus === "all" || book.status === selectedStatus

          return matchesSearch && matchesCategory && matchesStatus
        })
        .sort((left, right) => left.title.localeCompare(right.title)),
    [books, searchValue, selectedCategory, selectedStatus]
  )

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-3xl">Manage the library catalog</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Search, filter, add, edit, and remove books while keeping inventory logic in sync.
            </p>
          </div>
          <Button type="button" size="lg" className="rounded-full" onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="size-4" />
            Add New Book
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by title, author, or ISBN"
              className="h-11 rounded-xl bg-white/85 pl-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className={selectClassName}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className={selectClassName}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </CardContent>
      </Card>

      {filteredBooks.length === 0 ? (
        <EmptyState
          title="No books match those filters"
          description="Try a different search term, category, or availability status."
          icon={LibraryBig}
        />
      ) : (
        <>
          <Card className="hidden border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl lg:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[#eadbc7] bg-[#faf4e9] text-[#6b5135]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Title</th>
                    <th className="px-5 py-4 font-medium">Author</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">ISBN</th>
                    <th className="px-5 py-4 font-medium">Shelf</th>
                    <th className="px-5 py-4 font-medium">Copies</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((book) => (
                    <tr key={book.id} className="border-b border-[#f1e7d8] last:border-b-0">
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-medium text-[#35281d]">{book.title}</p>
                          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                            {book.description}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#6f5b46]">{book.author}</td>
                      <td className="px-5 py-4">
                        <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-[#fbf4e8]">
                          {book.category}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-[#6f5b46]">{book.isbn}</td>
                      <td className="px-5 py-4 text-[#6f5b46]">{book.shelfLocation}</td>
                      <td className="px-5 py-4 text-[#6f5b46]">
                        {book.availableCopies}/{book.totalCopies}
                      </td>
                      <td className="px-5 py-4">
                        <BookStatusBadge status={book.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingBook(book)}
                          >
                            <Edit3 className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (!window.confirm(`Delete "${book.title}" from the catalog?`)) {
                                return
                              }

                              const result = deleteBook(book.id)
                              if (!result.ok) {
                                toast.error(result.message)
                                return
                              }

                              toast.success(result.message)
                            }}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:hidden">
            {filteredBooks.map((book) => (
              <Card
                key={book.id}
                className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)]"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                      <p className="text-xl font-semibold text-[#35281d]">{book.title}</p>
                      <p className="text-sm text-[#6f5b46]">by {book.author}</p>
                    </div>
                    <BookStatusBadge status={book.status} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-[#fbf4e8]">
                      {book.category}
                    </Badge>
                    <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white">
                      {book.availableCopies}/{book.totalCopies} copies
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{book.description}</p>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" className="flex-1" onClick={() => setEditingBook(book)}>
                      <Edit3 className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        if (!window.confirm(`Delete "${book.title}" from the catalog?`)) {
                          return
                        }

                        const result = deleteBook(book.id)
                        if (!result.ok) {
                          toast.error(result.message)
                          return
                        }

                        toast.success(result.message)
                      }}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <BookFormDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        mode="add"
        categories={categories}
        onSubmit={addBook}
      />
      <BookFormDialog
        open={Boolean(editingBook)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingBook(null)
          }
        }}
        mode="edit"
        categories={categories}
        book={editingBook}
        onSubmit={(values) => {
          if (!editingBook) {
            return {
              ok: false,
              message: "No book selected for editing.",
            }
          }

          return updateBook(editingBook.id, values)
        }}
      />
    </div>
  )
}
