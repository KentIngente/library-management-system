import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { ActionResult, Book, BookFormValues } from "@/types"

const initialValues: BookFormValues = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  description: "",
  coverImage: "",
  totalCopies: 1,
  shelfLocation: "",
}

const inputClassName = "h-11 rounded-xl bg-white/85"

interface BookFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "add" | "edit"
  categories: string[]
  book?: Book | null
  onSubmit: (values: BookFormValues) => ActionResult
}

export function BookFormDialog({
  open,
  onOpenChange,
  mode,
  categories,
  book,
  onSubmit,
}: BookFormDialogProps) {
  const currentInitialValues = book
    ? {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        category: book.category,
        description: book.description,
        coverImage: book.coverImage,
        totalCopies: book.totalCopies,
        shelfLocation: book.shelfLocation,
      }
    : initialValues
  const formKey = `${book?.id ?? mode}-${Number(open)}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl rounded-[1.6rem] bg-[#fffdf9] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="text-3xl">
            {mode === "add" ? "Add a new book" : "Edit book details"}
          </DialogTitle>
          <DialogDescription>
            Manage realistic library metadata including ISBN, shelf location, and inventory.
          </DialogDescription>
        </DialogHeader>

        <BookFormFields
          key={formKey}
          initialValues={currentInitialValues}
          categories={categories}
          mode={mode}
          onOpenChange={onOpenChange}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}

interface BookFormFieldsProps {
  initialValues: BookFormValues
  categories: string[]
  mode: "add" | "edit"
  onOpenChange: (open: boolean) => void
  onSubmit: (values: BookFormValues) => ActionResult
}

function BookFormFields({
  initialValues: initialFormValues,
  categories,
  mode,
  onOpenChange,
  onSubmit,
}: BookFormFieldsProps) {
  const [formValues, setFormValues] = useState<BookFormValues>(initialFormValues)

  function updateField<Key extends keyof BookFormValues>(key: Key, value: BookFormValues[Key]) {
    setFormValues((currentValues) => ({
      ...currentValues,
      [key]: value,
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !formValues.title.trim() ||
      !formValues.author.trim() ||
      !formValues.isbn.trim() ||
      !formValues.category.trim() ||
      !formValues.description.trim() ||
      !formValues.shelfLocation.trim()
    ) {
      toast.error("Please complete all required fields.")
      return
    }

    if (Number(formValues.totalCopies) < 1) {
      toast.error("Total copies must be at least 1.")
      return
    }

    const result = onSubmit({
      ...formValues,
      totalCopies: Number(formValues.totalCopies),
    })

    if (!result.ok) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    onOpenChange(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 px-6 pb-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={formValues.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="Enter title"
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="author">Author</Label>
          <Input
            id="author"
            value={formValues.author}
            onChange={(event) => updateField("author", event.target.value)}
            placeholder="Enter author"
            className={inputClassName}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="isbn">ISBN</Label>
          <Input
            id="isbn"
            value={formValues.isbn}
            onChange={(event) => updateField("isbn", event.target.value)}
            placeholder="978-621-..."
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            list="book-categories"
            value={formValues.category}
            onChange={(event) => updateField("category", event.target.value)}
            placeholder="Technology, Literature..."
            className={inputClassName}
          />
          <datalist id="book-categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="shelfLocation">Shelf location</Label>
          <Input
            id="shelfLocation"
            value={formValues.shelfLocation}
            onChange={(event) => updateField("shelfLocation", event.target.value)}
            placeholder="T-101"
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="totalCopies">Total copies</Label>
          <Input
            id="totalCopies"
            type="number"
            min={1}
            value={formValues.totalCopies}
            onChange={(event) => updateField("totalCopies", Number(event.target.value) || 1)}
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="coverImage">Cover image URL</Label>
        <Input
          id="coverImage"
          value={formValues.coverImage}
          onChange={(event) => updateField("coverImage", event.target.value)}
          placeholder="Optional image URL"
          className={inputClassName}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formValues.description}
          onChange={(event) => updateField("description", event.target.value)}
          placeholder="Add a concise description for the catalog."
          className="min-h-28 rounded-2xl bg-white/85"
        />
      </div>

      <DialogFooter className="mx-0 mb-0 rounded-[1.4rem] border-[#eadbc7] bg-[#f9f3e8] p-4">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">{mode === "add" ? "Add Book" : "Save Changes"}</Button>
      </DialogFooter>
    </form>
  )
}
