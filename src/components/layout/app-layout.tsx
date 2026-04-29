import {
  BadgeAlert,
  BadgeCheck,
  BookCopy,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Menu,
  Shield,
  Star,
  Users,
  X,
} from "lucide-react"
import { useMemo, useState } from "react"
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/hooks/useAuth"
import { useBooks } from "@/hooks/useBooks"
import { cn } from "@/lib/utils"

const adminLinks = [
  { to: "/admin", label: "Admin Dashboard", icon: LayoutDashboard },
  { to: "/admin/books", label: "Book Management", icon: LibraryBig },
  { to: "/admin/records", label: "Borrow Records", icon: ClipboardList },
  { to: "/admin/sanctions", label: "Sanctions", icon: BadgeAlert },
]

const userLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/catalog", label: "Library Catalog", icon: BookOpen },
  { to: "/borrowed", label: "My Borrowed Books", icon: BookCopy },
  { to: "/penalties", label: "My Penalties", icon: BadgeAlert },
  { to: "/membership", label: "Membership Plans", icon: Star },
]

const pageCopy = {
  "/admin": {
    eyebrow: "Library Admin",
    title: "Operations overview",
    description:
      "Monitor catalog health, track current borrowing activity, and keep the library presentation-ready.",
  },
  "/admin/books": {
    eyebrow: "Book Management",
    title: "Catalog inventory",
    description:
      "Search, filter, add, edit, and manage every title stored in the local demo inventory.",
  },
  "/admin/records": {
    eyebrow: "Borrow Records",
    title: "Borrowing activity log",
    description:
      "Review who borrowed which title, when it is due, and mark returns in one clean workflow.",
  },
  "/admin/sanctions": {
    eyebrow: "Sanctions",
    title: "Penalty management",
    description:
      "Review late-return fines, payment methods used, and paid or unpaid sanction history.",
  },
  "/dashboard": {
    eyebrow: "Student Dashboard",
    title: "Your reading workspace",
    description:
      "Track borrowed books, due dates, alerts, membership details, and smart recommendations.",
  },
  "/catalog": {
    eyebrow: "Library Catalog",
    title: "Browse the collection",
    description:
      "Search by title, author, or category and borrow available books with real working demo logic.",
  },
  "/borrowed": {
    eyebrow: "My Borrowed Books",
    title: "Manage your loans",
    description:
      "View active, due soon, overdue, and returned items, then return books with one click.",
  },
  "/penalties": {
    eyebrow: "My Penalties",
    title: "Penalty summary",
    description:
      "Review unpaid fines, pay penalties online, and track automatic payment clearance history.",
  },
  "/membership": {
    eyebrow: "Membership Plans",
    title: "Pick the right plan",
    description:
      "Switch plans locally to demonstrate how borrowing limits change across user tiers.",
  },
}

export function AppLayout() {
  const { logout } = useAuth()
  const { activePlan, currentUser, hasUnpaidPenalties, userStats } = useBooks()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navigation = currentUser?.role === "admin" ? adminLinks : userLinks
  const copy = useMemo(
    () =>
      pageCopy[location.pathname as keyof typeof pageCopy] ?? {
        eyebrow: "Library Hub",
        title: "Library workspace",
        description: "Manage the library demo with realistic-looking local workflows.",
      },
    [location.pathname]
  )

  if (!currentUser) {
    return null
  }

  const roleLabel = currentUser.role === "admin" ? "Admin" : "Student"

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top_left,rgba(206,184,138,0.18),transparent_24%),linear-gradient(180deg,#f7f2e8_0%,#f1e7d8_100%)]">
      <div className="mx-auto flex max-w-7xl gap-4 p-4 lg:p-6">
        <aside
          className={cn(
            "fixed inset-y-4 left-4 z-40 w-[290px] rounded-[2rem] border border-[#d5c19d]/15 bg-[#1f2534] p-5 text-[#f7eddc] shadow-[0_25px_65px_rgba(12,18,32,0.28)] transition-transform duration-300 lg:static lg:translate-x-0",
            isMenuOpen ? "translate-x-0" : "-translate-x-[120%] lg:translate-x-0"
          )}
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3 lg:hidden">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-sm">
                  <LibraryBig className="size-4" />
                  Library Hub
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-[#f7eddc] hover:bg-white/10 hover:text-[#f7eddc]"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-sm lg:inline-flex">
                  <LibraryBig className="size-4" />
                  Library Hub
                </div>
                <div className="space-y-3">
                  <h1 className="text-3xl leading-tight text-[#fff7ea]">
                    Realistic library demo for live pitching
                  </h1>
                  <p className="text-sm text-[#d9c6ab]">
                    Modern library operations, borrowing flows, and membership controls powered
                    entirely by localStorage.
                  </p>
                </div>
              </div>

              <nav className="grid gap-3">
                {navigation.map((link) => {
                  const Icon = link.icon

                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setIsMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 rounded-[1.4rem] border p-4 transition duration-300",
                          isActive
                            ? "border-[#d1b688]/35 bg-white/12 shadow-[0_16px_30px_rgba(0,0,0,0.12)]"
                            : "border-white/5 bg-white/5 hover:bg-white/8"
                        )
                      }
                    >
                      <div className="flex size-10 items-center justify-center rounded-2xl bg-white/10">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#fff7ea]">{link.label}</p>
                        <p className="text-xs text-[#cdb795]">
                          {link.to.includes("admin")
                            ? "Library operations"
                            : link.to === "/catalog"
                              ? "Search and borrow"
                              : link.to === "/borrowed"
                                ? "Track and return"
                                : link.to === "/membership"
                                  ? "Plan simulation"
                                  : "Activity overview"}
                        </p>
                      </div>
                    </NavLink>
                  )
                })}
              </nav>
            </div>

            <div className="space-y-4">
              <Card className="border-white/10 bg-white/6 text-[#f7eddc]">
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-[#cdb795]">Signed in as</p>
                      <p className="mt-2 text-lg font-semibold text-[#fff7ea]">{currentUser.name}</p>
                    </div>
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-[#d9be8f] text-[#1f2534]">
                      <span className="text-sm font-bold">{currentUser.avatarInitials}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge className="rounded-full bg-[#d9be8f] text-[#1f2534]">{roleLabel}</Badge>
                    {currentUser.role === "student" ? (
                      <Badge className="rounded-full bg-white/10 text-[#fff7ea]">
                        {activePlan.name}
                      </Badge>
                    ) : (
                      <Badge className="rounded-full bg-white/10 text-[#fff7ea]">
                        Operations Mode
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-[#d9c6ab]">
                    {currentUser.role === "student"
                      ? hasUnpaidPenalties
                        ? `${userStats.unpaidPenaltyCount} unpaid penalt${userStats.unpaidPenaltyCount === 1 ? "y" : "ies"} on hold. Borrowing is temporarily disabled.`
                        : `${userStats.activeLoans}/${activePlan.borrowLimit} active books. ${userStats.remainingSlots} slot(s) left.`
                      : "Monitor catalog health, user activity, and returns without any backend dependency."}
                  </p>
                </CardContent>
              </Card>

              <Button
                type="button"
                variant="ghost"
                className="w-full rounded-full border border-white/10 bg-white/6 text-[#fff7ea] hover:bg-white/10 hover:text-[#fff7ea]"
                onClick={() => {
                  logout()
                  navigate("/login", { replace: true })
                }}
              >
                <LogOut className="size-4" />
                Logout
              </Button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="rounded-[2rem] border border-white/70 bg-white/78 p-4 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl lg:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="rounded-2xl bg-[#f8f1e6] lg:hidden"
                  onClick={() => setIsMenuOpen(true)}
                >
                  <Menu className="size-4" />
                </Button>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
                    {copy.eyebrow}
                  </p>
                  <div className="space-y-2">
                    <h2 className="text-4xl leading-tight md:text-5xl">{copy.title}</h2>
                    <p className="max-w-3xl text-sm text-[#6c5842] md:text-base">
                      {copy.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="outline" className="rounded-full border-[#d4be99] bg-[#f8f1e6] px-3 py-1">
                  <Users className="mr-1 size-3.5" />
                  {currentUser.department}
                </Badge>
                <Badge variant="outline" className="rounded-full border-[#d4be99] bg-white px-3 py-1">
                  {currentUser.role === "admin" ? (
                    <>
                      <Shield className="mr-1 size-3.5" />
                      Admin Access
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="mr-1 size-3.5" />
                      {activePlan.name}
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </header>

          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
