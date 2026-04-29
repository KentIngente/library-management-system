import {
  seedBooks,
  seedBorrowRecords,
  seedPayments,
  seedSanctions,
  seedUsers,
} from "@/data/seedData"
import type {
  AuthSession,
  Book,
  BorrowRecord,
  PenaltyPaymentRecord,
  SanctionRecord,
  User,
} from "@/types"

export const STORAGE_KEYS = {
  users: "library-hub-v2-users",
  books: "library-hub-v2-books",
  borrowRecords: "library-hub-v2-borrow-records",
  sanctions: "library-hub-v2-sanctions",
  payments: "library-hub-v2-payments",
  session: "library-hub-v2-session",
  seedVersion: "library-hub-v2-seed-version",
} as const

export const USERS_UPDATED_EVENT = "library-hub-users-updated"

const SEED_VERSION = "2026-04-29-instant-penalty-payments-demo-reset"

function mergeById<T extends { id: string }>(currentItems: T[], seedItems: T[]) {
  const existingIds = new Set(currentItems.map((item) => item.id))
  const missingSeedItems = seedItems.filter((item) => !existingIds.has(item.id))

  return [...currentItems, ...missingSeedItems]
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

export function readStorage<T>(key: string, fallbackValue: T) {
  if (!canUseStorage()) {
    return fallbackValue
  }

  try {
    const rawValue = window.localStorage.getItem(key)
    return rawValue ? (JSON.parse(rawValue) as T) : fallbackValue
  } catch {
    return fallbackValue
  }
}

export function writeStorage<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export function removeStorage(key: string) {
  if (!canUseStorage()) {
    return
  }

  window.localStorage.removeItem(key)
}

export function initializeLibraryStorage() {
  if (!canUseStorage()) {
    return
  }

  const currentVersion = window.localStorage.getItem(STORAGE_KEYS.seedVersion)

  if (currentVersion !== SEED_VERSION) {
    writeStorage<User[]>(
      STORAGE_KEYS.users,
      mergeById(readStorage<User[]>(STORAGE_KEYS.users, []), seedUsers)
    )
    writeStorage<Book[]>(
      STORAGE_KEYS.books,
      mergeById(readStorage<Book[]>(STORAGE_KEYS.books, []), seedBooks)
    )
    writeStorage<BorrowRecord[]>(
      STORAGE_KEYS.borrowRecords,
      mergeById(readStorage<BorrowRecord[]>(STORAGE_KEYS.borrowRecords, []), seedBorrowRecords)
    )
    // Reset sanctions and payments to the seeded demo state so the payment flow
    // is immediately available again after a refresh.
    writeStorage<SanctionRecord[]>(STORAGE_KEYS.sanctions, seedSanctions)
    writeStorage<PenaltyPaymentRecord[]>(STORAGE_KEYS.payments, seedPayments)
    window.localStorage.setItem(STORAGE_KEYS.seedVersion, SEED_VERSION)

    const session = readStorage<AuthSession | null>(STORAGE_KEYS.session, null)
    if (session && !seedUsers.some((user) => user.id === session.userId)) {
      removeStorage(STORAGE_KEYS.session)
    }

    return
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.users)) {
    writeStorage<User[]>(STORAGE_KEYS.users, seedUsers)
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.books)) {
    writeStorage<Book[]>(STORAGE_KEYS.books, seedBooks)
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.borrowRecords)) {
    writeStorage<BorrowRecord[]>(STORAGE_KEYS.borrowRecords, seedBorrowRecords)
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.sanctions)) {
    writeStorage<SanctionRecord[]>(STORAGE_KEYS.sanctions, seedSanctions)
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.payments)) {
    writeStorage<PenaltyPaymentRecord[]>(STORAGE_KEYS.payments, seedPayments)
  }
}

export function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`
}
