import {
  BookOpenCheck,
  BookOpenText,
  ClockAlert,
  PieChart,
  Users,
} from "lucide-react"
import { Link } from "react-router-dom"

import { BorrowStatusBadge } from "@/components/books/borrow-status-badge"
import { StatCard } from "@/components/dashboard/stat-card"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBooks } from "@/hooks/useBooks"
import { cn } from "@/lib/utils"
import { formatDate } from "@/utils/dateUtils"

export function AdminDashboard() {
  const { adminStats, books, popularCategories, recentBorrowActivity } = useBooks()
  const lowStockBooks = books.filter((book) => book.status === "Low Stock" || book.status === "Unavailable")

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Books"
          value={adminStats.totalBooks}
          detail="Complete titles currently stored in the catalog."
          icon={BookOpenText}
        />
        <StatCard
          title="Available Books"
          value={adminStats.availableBooks}
          detail="Titles that still have at least one copy available."
          icon={BookOpenCheck}
          tone="beige"
        />
        <StatCard
          title="Borrowed Books"
          value={adminStats.borrowedBooks}
          detail="All active loans currently issued to users."
          icon={ClockAlert}
        />
        <StatCard
          title="Total Users"
          value={adminStats.totalUsers}
          detail="All seeded users participating in the demo."
          icon={Users}
        />
        <StatCard
          title="Overdue Books"
          value={adminStats.overdueBooks}
          detail="Items that have passed their due date and need action."
          icon={PieChart}
          tone="navy"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-3xl">Recent borrow activity</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                A live feed of the latest borrowing records across the library system.
              </p>
            </div>
            <Link
              to="/admin/records"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full bg-[#fbf4e8]"
              )}
            >
              Open records
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentBorrowActivity.length === 0 ? (
              <EmptyState
                title="No activity yet"
                description="Borrow records will appear here once users start checking out books."
                icon={ClockAlert}
              />
            ) : (
              recentBorrowActivity.map((record) => (
                <div
                  key={record.id}
                  className="flex flex-col gap-3 rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-[#35281d]">{record.book.title}</p>
                    <p className="text-sm text-[#6f5b46]">
                      Borrowed by {record.user.name} on {formatDate(record.borrowDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white px-3 py-1">
                      Due {formatDate(record.dueDate)}
                    </Badge>
                    <BorrowStatusBadge status={record.status} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-3xl">Most borrowed categories</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Helpful for explaining reading trends and demand patterns.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {popularCategories.length === 0 ? (
                <EmptyState
                  title="No category trends yet"
                  description="Category insights will show up after the first borrow transactions."
                  icon={PieChart}
                />
              ) : (
                popularCategories.map((item, index) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between rounded-[1.2rem] border border-[#eadbc7] bg-[#fcf8f2] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-xl bg-[#f0e2ce] text-sm font-semibold text-[#6b5135]">
                        {index + 1}
                      </div>
                      <p className="font-medium text-[#35281d]">{item.category}</p>
                    </div>
                    <Badge className="rounded-full bg-[#1f2534] text-[#f7eddc]">
                      {item.count} loan{item.count === 1 ? "" : "s"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-3xl">Low stock watchlist</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Titles that may need restocking or attention during the demo.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {lowStockBooks.length === 0 ? (
                <EmptyState
                  title="Inventory looks healthy"
                  description="No titles are currently flagged as low stock or unavailable."
                  icon={BookOpenCheck}
                />
              ) : (
                lowStockBooks.slice(0, 5).map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between rounded-[1.2rem] border border-[#eadbc7] bg-[#fcf8f2] px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-[#35281d]">{book.title}</p>
                      <p className="text-sm text-[#6f5b46]">
                        {book.availableCopies}/{book.totalCopies} copies available
                      </p>
                    </div>
                    <Badge
                      className={
                        book.status === "Unavailable"
                          ? "rounded-full bg-rose-100 text-rose-900"
                          : "rounded-full bg-amber-100 text-amber-900"
                      }
                    >
                      {book.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
