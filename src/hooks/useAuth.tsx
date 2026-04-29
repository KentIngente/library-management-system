import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react"

import type {
  ActionResult,
  AuthSession,
  LoginCredentials,
  MembershipPlanId,
  RegisterCredentials,
  User,
} from "@/types"
import {
  USERS_UPDATED_EVENT,
  STORAGE_KEYS,
  createId,
  initializeLibraryStorage,
  readStorage,
  removeStorage,
  writeStorage,
} from "@/utils/storage"

interface AuthContextValue {
  sessionUserId: string | null
  isLoading: boolean
  login: (credentials: LoginCredentials) => ActionResult
  register: (credentials: RegisterCredentials) => ActionResult
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: PropsWithChildren) {
  const [sessionUserId, setSessionUserId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initializeLibraryStorage()

    const timer = window.setTimeout(() => {
      const session = readStorage<AuthSession | null>(STORAGE_KEYS.session, null)
      setSessionUserId(session?.userId ?? null)
      setIsLoading(false)
    }, 250)

    return () => window.clearTimeout(timer)
  }, [])

  function login(credentials: LoginCredentials): ActionResult {
    const users = readStorage<User[]>(STORAGE_KEYS.users, [])
    const normalizedEmail = credentials.email.trim().toLowerCase()
    const user = users.find(
      (item) =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === credentials.password.trim()
    )

    if (!user) {
      return {
        ok: false,
        message: "Invalid email or password. Please check your credentials and try again.",
      }
    }

    writeStorage<AuthSession>(STORAGE_KEYS.session, { userId: user.id })
    setSessionUserId(user.id)

    return {
      ok: true,
      message: `Welcome back, ${user.fullName ?? user.name}.`,
    }
  }

  function register(credentials: RegisterCredentials): ActionResult {
    const users = readStorage<User[]>(STORAGE_KEYS.users, [])
    const fullName = credentials.fullName.trim()
    const normalizedEmail = credentials.email.trim().toLowerCase()
    const password = credentials.password.trim()

    if (!fullName || !normalizedEmail || !password) {
      return {
        ok: false,
        message: "Please complete all required registration fields.",
      }
    }

    const emailExists = users.some((user) => user.email.toLowerCase() === normalizedEmail)

    if (emailExists) {
      return {
        ok: false,
        message: "That email is already registered. Please use a different one.",
      }
    }

    if (password.length < 6) {
      return {
        ok: false,
        message: "Password must be at least 6 characters long.",
      }
    }

    const membershipPlanId: MembershipPlanId = "free"
    const department = credentials.department?.trim() || "General Student"
    const studentId = credentials.studentId?.trim() || undefined
    const createdAt = new Date().toISOString()
    const nextUser: User = {
      id: createId("user"),
      name: fullName,
      fullName,
      email: normalizedEmail,
      password,
      role: "student",
      membershipPlanId,
      membershipPlan: "Free Plan",
      borrowLimit: 2,
      department,
      studentId,
      avatarInitials: getInitials(fullName),
      createdAt,
    }

    writeStorage<User[]>(STORAGE_KEYS.users, [...users, nextUser])
    window.dispatchEvent(new Event(USERS_UPDATED_EVENT))

    return {
      ok: true,
      message: "Registration successful. You can now sign in with your account.",
    }
  }

  function logout() {
    removeStorage(STORAGE_KEYS.session)
    setSessionUserId(null)
  }

  const value = useMemo(
    () => ({
      sessionUserId,
      isLoading,
      login,
      register,
      logout,
    }),
    [isLoading, sessionUserId]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function getInitials(fullName: string) {
  const parts = fullName
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    return "LH"
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
