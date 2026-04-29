import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react"

import { membershipPlans } from "@/data/seedData"
import { useAuth } from "@/hooks/useAuth"
import type {
  ActionResult,
  Book,
  BookFormValues,
  BorrowRecord,
  EnrichedBorrowRecord,
  MembershipPlan,
  MembershipPlanId,
  PenaltyPaymentRecord,
  PenaltyPaymentSubmission,
  Recommendation,
  SanctionRecord,
  SanctionStatus,
  User,
} from "@/types"
import { addDays, getOverdueDaysAfterGrace } from "@/utils/dateUtils"
import { formatCurrencyPHP } from "@/utils/formatters"
import {
  enrichBorrowRecords,
  getCategories,
  getMostBorrowedCategories,
  getPlanById,
  getRecommendations,
  withBookStatus,
} from "@/utils/libraryUtils"
import {
  STORAGE_KEYS,
  USERS_UPDATED_EVENT,
  createId,
  initializeLibraryStorage,
  readStorage,
  writeStorage,
} from "@/utils/storage"

interface UserStats {
  activeLoans: number
  returnedBooks: number
  dueSoon: number
  overdue: number
  remainingSlots: number
  unpaidPenaltyCount: number
  totalUnpaidFine: number
}

interface AdminStats {
  totalBooks: number
  availableBooks: number
  borrowedBooks: number
  totalUsers: number
  overdueBooks: number
  unpaidSanctions: number
}

interface LibraryDataContextValue {
  isLoading: boolean
  users: User[]
  books: Book[]
  borrowRecords: BorrowRecord[]
  sanctions: SanctionRecord[]
  payments: PenaltyPaymentRecord[]
  enrichedBorrowRecords: EnrichedBorrowRecord[]
  currentUser: User | null
  activePlan: MembershipPlan
  plans: MembershipPlan[]
  categories: string[]
  adminStats: AdminStats
  userStats: UserStats
  userBorrowRecords: EnrichedBorrowRecord[]
  activeUserBorrowRecords: EnrichedBorrowRecord[]
  currentUserSanctions: SanctionRecord[]
  unpaidUserSanctions: SanctionRecord[]
  resolvedUserSanctions: SanctionRecord[]
  currentUserPayments: PenaltyPaymentRecord[]
  hasUnpaidPenalties: boolean
  recentBorrowActivity: EnrichedBorrowRecord[]
  popularCategories: { category: string; count: number }[]
  recommendations: Recommendation[]
  addBook: (values: BookFormValues) => ActionResult
  updateBook: (bookId: string, values: BookFormValues) => ActionResult
  deleteBook: (bookId: string) => ActionResult
  borrowBook: (bookId: string) => ActionResult
  returnBook: (recordId: string) => ActionResult
  updateSanctionStatus: (sanctionId: string, nextStatus: SanctionStatus) => ActionResult
  submitPenaltyPayment: (values: PenaltyPaymentSubmission) => ActionResult
  selectMembershipPlan: (planId: MembershipPlanId) => ActionResult
}

const LibraryDataContext = createContext<LibraryDataContextValue | undefined>(undefined)

export function LibraryDataProvider({ children }: PropsWithChildren) {
  const { sessionUserId } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([])
  const [sanctions, setSanctions] = useState<SanctionRecord[]>([])
  const [payments, setPayments] = useState<PenaltyPaymentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    initializeLibraryStorage()

    const timer = window.setTimeout(() => {
      setUsers(readStorage<User[]>(STORAGE_KEYS.users, []))
      setBooks(readStorage<Book[]>(STORAGE_KEYS.books, []))
      setBorrowRecords(readStorage<BorrowRecord[]>(STORAGE_KEYS.borrowRecords, []))
      setSanctions(readStorage<SanctionRecord[]>(STORAGE_KEYS.sanctions, []))
      setPayments(readStorage<PenaltyPaymentRecord[]>(STORAGE_KEYS.payments, []))
      setIsHydrated(true)
      setIsLoading(false)
    }, 350)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeStorage(STORAGE_KEYS.users, users)
  }, [isHydrated, users])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    const syncUsersFromStorage = () => {
      setUsers(readStorage<User[]>(STORAGE_KEYS.users, []))
    }

    window.addEventListener(USERS_UPDATED_EVENT, syncUsersFromStorage)

    return () => window.removeEventListener(USERS_UPDATED_EVENT, syncUsersFromStorage)
  }, [isHydrated])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeStorage(STORAGE_KEYS.books, books)
  }, [books, isHydrated])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeStorage(STORAGE_KEYS.borrowRecords, borrowRecords)
  }, [borrowRecords, isHydrated])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeStorage(STORAGE_KEYS.sanctions, sanctions)
  }, [isHydrated, sanctions])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeStorage(STORAGE_KEYS.payments, payments)
  }, [isHydrated, payments])

  const currentUser = useMemo(
    () => users.find((user) => user.id === sessionUserId) ?? null,
    [sessionUserId, users]
  )

  const activePlan = getPlanById(membershipPlans, currentUser?.membershipPlanId ?? "student")
  const categories = getCategories(books)
  const enrichedBorrowRecords = enrichBorrowRecords(borrowRecords, books, users)
  const userBorrowRecords = currentUser
    ? enrichedBorrowRecords.filter((record) => record.userId === currentUser.id)
    : []
  const activeUserBorrowRecords = userBorrowRecords.filter((record) => !record.returnedDate)
  const currentUserSanctions = currentUser
    ? sanctions
        .filter((sanction) => sanction.userId === currentUser.id)
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        )
    : []
  const unpaidUserSanctions = currentUserSanctions.filter(
    (sanction) => sanction.status === "Unpaid"
  )
  const resolvedUserSanctions = currentUserSanctions.filter(
    (sanction) => sanction.status !== "Unpaid"
  )
  const currentUserPayments = currentUser
    ? [...payments]
        .filter((payment) => payment.userId === currentUser.id)
        .sort(
          (left, right) =>
            new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime()
        )
    : []
  const hasUnpaidPenalties = unpaidUserSanctions.length > 0
  const recentBorrowActivity = enrichedBorrowRecords.slice(0, 6)
  const popularCategories = getMostBorrowedCategories(enrichedBorrowRecords).slice(0, 5)
  const recommendations = currentUser
    ? getRecommendations(currentUser, books, enrichedBorrowRecords, popularCategories)
    : []

  const adminStats = {
    totalBooks: books.length,
    availableBooks: books.filter((book) => book.availableCopies > 0).length,
    borrowedBooks: enrichedBorrowRecords.filter((record) => !record.returnedDate).length,
    totalUsers: users.length,
    overdueBooks: enrichedBorrowRecords.filter((record) => record.status === "Overdue").length,
    unpaidSanctions: sanctions.filter((sanction) => sanction.status === "Unpaid").length,
  }

  const userStats = {
    activeLoans: activeUserBorrowRecords.length,
    returnedBooks: userBorrowRecords.filter((record) => record.status === "Returned").length,
    dueSoon: userBorrowRecords.filter((record) => record.displayStatus === "Due Soon").length,
    overdue: userBorrowRecords.filter((record) => record.status === "Overdue").length,
    remainingSlots: Math.max(activePlan.borrowLimit - activeUserBorrowRecords.length, 0),
    unpaidPenaltyCount: unpaidUserSanctions.length,
    totalUnpaidFine: unpaidUserSanctions.reduce(
      (total, sanction) => total + sanction.fineAmount,
      0
    ),
  }

  function addBook(values: BookFormValues): ActionResult {
    const duplicateIsbn = books.some((book) => book.isbn === values.isbn.trim())

    if (duplicateIsbn) {
      return {
        ok: false,
        message: "A book with that ISBN already exists in the catalog.",
      }
    }

    const totalCopies = Number(values.totalCopies)
    const newBook = withBookStatus({
      id: createId("book"),
      title: values.title.trim(),
      author: values.author.trim(),
      isbn: values.isbn.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      coverImage: values.coverImage.trim(),
      totalCopies,
      availableCopies: totalCopies,
      shelfLocation: values.shelfLocation.trim(),
    })

    setBooks((currentBooks) => [newBook, ...currentBooks])

    return {
      ok: true,
      message: `${newBook.title} was added to the catalog.`,
    }
  }

  function updateBook(bookId: string, values: BookFormValues): ActionResult {
    const existingBook = books.find((book) => book.id === bookId)

    if (!existingBook) {
      return {
        ok: false,
        message: "That book could not be found.",
      }
    }

    const duplicateIsbn = books.some(
      (book) => book.id !== bookId && book.isbn === values.isbn.trim()
    )

    if (duplicateIsbn) {
      return {
        ok: false,
        message: "Another book already uses that ISBN.",
      }
    }

    const activeLoanCount = borrowRecords.filter(
      (record) => record.bookId === bookId && !record.returnedDate
    ).length
    const nextTotalCopies = Number(values.totalCopies)

    if (nextTotalCopies < activeLoanCount) {
      return {
        ok: false,
        message: `This title currently has ${activeLoanCount} active loan(s), so total copies cannot be lower than that.`,
      }
    }

    const updatedBook = withBookStatus({
      ...existingBook,
      title: values.title.trim(),
      author: values.author.trim(),
      isbn: values.isbn.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      coverImage: values.coverImage.trim(),
      totalCopies: nextTotalCopies,
      availableCopies: nextTotalCopies - activeLoanCount,
      shelfLocation: values.shelfLocation.trim(),
    })

    setBooks((currentBooks) =>
      currentBooks.map((book) => (book.id === bookId ? updatedBook : book))
    )

    return {
      ok: true,
      message: `${updatedBook.title} was updated.`,
    }
  }

  function deleteBook(bookId: string): ActionResult {
    const linkedRecords = borrowRecords.filter((record) => record.bookId === bookId)

    if (linkedRecords.length > 0) {
      return {
        ok: false,
        message: "This book already has borrow history, so it cannot be deleted from the demo catalog.",
      }
    }

    const targetBook = books.find((book) => book.id === bookId)

    if (!targetBook) {
      return {
        ok: false,
        message: "That book could not be found.",
      }
    }

    setBooks((currentBooks) => currentBooks.filter((book) => book.id !== bookId))

    return {
      ok: true,
      message: `${targetBook.title} was removed from the catalog.`,
    }
  }

  function borrowBook(bookId: string): ActionResult {
    if (!currentUser || currentUser.role !== "student") {
      return {
        ok: false,
        message: "Only student accounts can borrow books in this demo.",
      }
    }

    if (hasUnpaidPenalties) {
      return {
        ok: false,
        message: "You have unpaid penalties. Please settle them before borrowing again.",
      }
    }

    const book = books.find((item) => item.id === bookId)

    if (!book) {
      return {
        ok: false,
        message: "That book could not be found.",
      }
    }

    if (book.availableCopies <= 0) {
      return {
        ok: false,
        message: "This title is currently unavailable.",
      }
    }

    const hasActiveCopy = borrowRecords.some(
      (record) =>
        record.userId === currentUser.id &&
        record.bookId === bookId &&
        record.returnedDate === null
    )

    if (hasActiveCopy) {
      return {
        ok: false,
        message: "You already have an active copy of this book.",
      }
    }

    const activeLoans = borrowRecords.filter(
      (record) => record.userId === currentUser.id && record.returnedDate === null
    ).length

    if (activeLoans >= activePlan.borrowLimit) {
      return {
        ok: false,
        message: `Your ${activePlan.name} allows up to ${activePlan.borrowLimit} active books.`,
      }
    }

    const borrowDate = new Date()
    const dueDate = addDays(borrowDate, activePlan.dueDays)

    setBorrowRecords((currentRecords) => [
      {
        id: createId("record"),
        userId: currentUser.id,
        bookId,
        borrowDate: borrowDate.toISOString(),
        dueDate: dueDate.toISOString(),
        returnedDate: null,
      },
      ...currentRecords,
    ])

    setBooks((currentBooks) =>
      currentBooks.map((item) =>
        item.id === bookId
          ? withBookStatus({
              ...item,
              availableCopies: item.availableCopies - 1,
            })
          : item
      )
    )

    return {
      ok: true,
      message: `${book.title} was borrowed successfully.`,
    }
  }

  function returnBook(recordId: string): ActionResult {
    const targetRecord = borrowRecords.find((record) => record.id === recordId)

    if (!targetRecord) {
      return {
        ok: false,
        message: "That borrow record could not be found.",
      }
    }

    if (targetRecord.returnedDate) {
      return {
        ok: false,
        message: "This book has already been returned.",
      }
    }

    if (currentUser?.role === "student" && targetRecord.userId !== currentUser.id) {
      return {
        ok: false,
        message: "You can only return books borrowed under your account.",
      }
    }

    const targetBook = books.find((book) => book.id === targetRecord.bookId)
    const targetUser = users.find((user) => user.id === targetRecord.userId)

    if (!targetBook || !targetUser) {
      return {
        ok: false,
        message: "This borrow record is missing related book or user details.",
      }
    }

    const returnedAt = new Date().toISOString()
    const overdueDays = getOverdueDaysAfterGrace(targetRecord.dueDate, returnedAt)
    const fineAmount = overdueDays * 10

    setBorrowRecords((currentRecords) =>
      currentRecords.map((record) =>
        record.id === recordId
          ? {
              ...record,
              returnedDate: returnedAt,
            }
          : record
      )
    )

    setBooks((currentBooks) =>
      currentBooks.map((book) =>
        book.id === targetRecord.bookId
          ? withBookStatus({
              ...book,
              availableCopies: Math.min(book.availableCopies + 1, book.totalCopies),
            })
          : book
      )
    )

    if (overdueDays > 0) {
      setSanctions((currentSanctions) => [
        {
          id: createId("sanction"),
          userId: targetUser.id,
          userName: targetUser.name,
          bookId: targetBook.id,
          bookTitle: targetBook.title,
          dueDate: targetRecord.dueDate,
          returnedAt,
          overdueDays,
          fineAmount,
          status: "Unpaid",
          createdAt: returnedAt,
        },
        ...currentSanctions,
      ])
    }

    return {
      ok: true,
      message:
        overdueDays > 0
          ? `${targetBook.title} was returned. Late return penalty applied: ${formatCurrencyPHP(fineAmount)} for ${overdueDays} overdue day${overdueDays === 1 ? "" : "s"}.`
          : `${targetBook.title} was returned successfully.`,
    }
  }

  function updateSanctionStatus(
    sanctionId: string,
    nextStatus: SanctionStatus
  ): ActionResult {
    const targetSanction = sanctions.find((sanction) => sanction.id === sanctionId)

    if (!targetSanction) {
      return {
        ok: false,
        message: "That sanction record could not be found.",
      }
    }

    if (targetSanction.status === nextStatus) {
      return {
        ok: false,
        message: `This sanction is already marked as ${nextStatus.toLowerCase()}.`,
      }
    }

    setSanctions((currentSanctions) =>
      currentSanctions.map((sanction) =>
        sanction.id === sanctionId
          ? {
              ...sanction,
              status: nextStatus,
            }
          : sanction
      )
    )

    return {
      ok: true,
      message: `${targetSanction.bookTitle} for ${targetSanction.userName} was marked as ${nextStatus.toLowerCase()}.`,
    }
  }

  function submitPenaltyPayment(values: PenaltyPaymentSubmission): ActionResult {
    if (!currentUser || currentUser.role !== "student") {
      return {
        ok: false,
        message: "Only student accounts can pay penalties in this demo.",
      }
    }

    const targetSanction = sanctions.find((sanction) => sanction.id === values.sanctionId)

    if (!targetSanction || targetSanction.userId !== currentUser.id) {
      return {
        ok: false,
        message: "That sanction record could not be found for your account.",
      }
    }

    if (targetSanction.status !== "Unpaid") {
      return {
        ok: false,
        message: "Only unpaid sanctions can be paid online.",
      }
    }

    const referenceNumber = values.referenceNumber.trim()

    if (!referenceNumber) {
      return {
        ok: false,
        message: "Please enter a reference number.",
      }
    }

    const paidAt = new Date().toISOString()

    setPayments((currentPayments) => [
      {
        id: createId("payment"),
        userId: currentUser.id,
        sanctionId: targetSanction.id,
        amount: targetSanction.fineAmount,
        paymentMethod: values.paymentMethod,
        referenceNumber,
        status: "Paid",
        paidAt,
      },
      ...currentPayments,
    ])

    setSanctions((currentSanctions) =>
      currentSanctions.map((sanction) =>
        sanction.id === targetSanction.id
          ? {
              ...sanction,
              status: "Paid",
            }
          : sanction
      )
    )

    return {
      ok: true,
      message: "Payment successful. Your penalty is now cleared.",
    }
  }

  function selectMembershipPlan(planId: MembershipPlanId): ActionResult {
    if (!currentUser || currentUser.role !== "student") {
      return {
        ok: false,
        message: "Only student accounts can change membership plans.",
      }
    }

    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === currentUser.id
          ? {
              ...user,
              membershipPlanId: planId,
              membershipPlan: getPlanById(membershipPlans, planId).name,
              borrowLimit: getPlanById(membershipPlans, planId).borrowLimit,
            }
          : user
      )
    )

    return {
      ok: true,
      message: `${getPlanById(membershipPlans, planId).name} selected for this account.`,
    }
  }

  const value: LibraryDataContextValue = {
    isLoading,
    users,
    books,
    borrowRecords,
    sanctions,
    payments,
    enrichedBorrowRecords,
    currentUser,
    activePlan,
    plans: membershipPlans,
    categories,
    adminStats,
    userStats,
    userBorrowRecords,
    activeUserBorrowRecords,
    currentUserSanctions,
    unpaidUserSanctions,
    resolvedUserSanctions,
    currentUserPayments,
    hasUnpaidPenalties,
    recentBorrowActivity,
    popularCategories,
    recommendations,
    addBook,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
    updateSanctionStatus,
    submitPenaltyPayment,
    selectMembershipPlan,
  }

  return <LibraryDataContext.Provider value={value}>{children}</LibraryDataContext.Provider>
}

export function useBooks() {
  const context = useContext(LibraryDataContext)

  if (!context) {
    throw new Error("useBooks must be used within a LibraryDataProvider")
  }

  return context
}
