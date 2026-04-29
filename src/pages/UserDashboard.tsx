import {
  AlertTriangle,
  ArrowRight,
  BadgeAlert,
  BookMarked,
  Clock3,
  Sparkles,
} from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { BorrowStatusBadge } from "@/components/books/borrow-status-badge"
import { StatCard } from "@/components/dashboard/stat-card"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBooks } from "@/hooks/useBooks"
import { cn } from "@/lib/utils"
import { formatDate, formatDueLabel } from "@/utils/dateUtils"
import { formatCurrencyPHP } from "@/utils/formatters"

export function UserDashboard() {
  const {
    activePlan,
    activeUserBorrowRecords,
    currentUser,
    hasUnpaidPenalties,
    recommendations,
    returnBook,
    userBorrowRecords,
    userStats,
  } = useBooks()

  const nextAlertRecord = activeUserBorrowRecords.find(
    (record) => record.displayStatus === "Due Soon" || record.status === "Overdue"
  )

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-5">
            <Badge variant="outline" className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1">
              Welcome back, {currentUser?.name}
            </Badge>
            <div className="space-y-3">
              <h3 className="text-4xl leading-tight md:text-5xl">
                Stay on top of your reading with a realistic student library flow.
              </h3>
              <p className="max-w-2xl text-sm text-[#6c5842] md:text-base">
                Track what you borrowed, what is due next, and which books the system recommends
                based on your reading behavior.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/catalog" className={cn(buttonVariants({ size: "lg" }), "rounded-full")}>
                Explore catalog
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/borrowed"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "rounded-full bg-[#fbf4e8]"
                )}
              >
                View borrowed books
              </Link>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-[#e8d7c2] bg-[#faf4ea] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
              Membership Plan
            </p>
            <h4 className="mt-3 text-3xl">{activePlan.name}</h4>
            <p className="mt-3 text-sm text-[#6c5842]">{activePlan.description}</p>

            <div className="mt-5 grid gap-3">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Borrow limit</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {userStats.activeLoans}/{activePlan.borrowLimit} active books
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Due window</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">{activePlan.dueDays} days</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Loans"
          value={userStats.activeLoans}
          detail="Books you currently have checked out."
          icon={BookMarked}
        />
        <StatCard
          title="Due Soon"
          value={userStats.dueSoon}
          detail="Books that need attention within the next three days."
          icon={Clock3}
          tone="beige"
        />
        <StatCard
          title="Overdue"
          value={userStats.overdue}
          detail="Loans that have passed their due date."
          icon={AlertTriangle}
        />
        <StatCard
          title="Unpaid Penalties"
          value={userStats.unpaidPenaltyCount}
          detail={
            userStats.unpaidPenaltyCount > 0
              ? `${formatCurrencyPHP(userStats.totalUnpaidFine)} currently blocks new borrowing.`
              : "No unpaid sanctions on your account."
          }
          icon={BadgeAlert}
          tone="navy"
        />
      </section>

      {hasUnpaidPenalties ? (
        <Card className="border-rose-200 bg-rose-50/90 shadow-[0_20px_55px_rgba(190,80,80,0.08)] backdrop-blur-xl">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-xl font-semibold text-rose-950">
                You have unpaid penalties. Please settle them before borrowing again.
              </p>
              <p className="text-sm text-rose-900">
                Current unpaid total: {formatCurrencyPHP(userStats.totalUnpaidFine)} across{" "}
                {userStats.unpaidPenaltyCount} sanction
                {userStats.unpaidPenaltyCount === 1 ? "" : "s"}.
              </p>
            </div>
            <Link
              to="/penalties"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full border-rose-200 bg-white text-rose-950 hover:bg-rose-100"
              )}
            >
              View penalties
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-3xl">Currently borrowed books</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                See what is active, when it is due, and what needs attention.
              </p>
            </div>
            {nextAlertRecord ? (
              <Badge className="rounded-full bg-[#1f2534] text-[#f7eddc]">
                Next alert: {formatDueLabel(nextAlertRecord.daysUntilDue)}
              </Badge>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            {activeUserBorrowRecords.length === 0 ? (
              <EmptyState
                title="No active loans yet"
                description="Borrow a book from the catalog to populate your reading dashboard."
                icon={BookMarked}
              />
            ) : (
              activeUserBorrowRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex flex-col gap-3 rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-[#35281d]">{record.book.title}</p>
                    <p className="text-sm text-[#6f5b46]">
                      Due {formatDate(record.dueDate)} • {formatDueLabel(record.daysUntilDue)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <BorrowStatusBadge status={record.displayStatus} />
                    <Link to="/borrowed" className={buttonVariants({ variant: "outline", size: "sm" })}>
                      Manage
                    </Link>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-3xl">AI Recommendations</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Smart-looking suggestions based on your borrowed categories and popular books.
              </p>
            </div>
            <Badge className="rounded-full bg-[#d9be8f] text-[#35281d]">
              <Sparkles className="mr-1 size-3.5" />
              AI Suggested
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.length === 0 ? (
              <EmptyState
                title="Recommendations will appear here"
                description="Once the catalog is available and your history exists, suggestions will surface automatically."
                icon={Sparkles}
              />
            ) : (
              recommendations.map((recommendation) => (
                <div
                  key={recommendation.book.id}
                  className="rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-semibold text-[#35281d]">{recommendation.book.title}</p>
                        <Badge variant="outline" className="rounded-full border-[#d8c39f] bg-white px-3 py-1">
                          {recommendation.book.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-[#6f5b46]">by {recommendation.book.author}</p>
                      <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
                    </div>
                    <Sparkles className="mt-1 size-5 text-[#8d6f49]" />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-3xl">Activity summary</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              A quick overview of your borrowing history stored locally on this device.
            </p>
          </div>
          <Link
            to="/membership"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-full bg-[#fbf4e8]"
            )}
          >
            Change plan
          </Link>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-5">
            <p className="text-sm text-[#7a654e]">Total records</p>
            <p className="mt-2 text-3xl font-semibold text-[#35281d]">{userBorrowRecords.length}</p>
          </div>
          <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-5">
            <p className="text-sm text-[#7a654e]">Remaining limit</p>
            <p className="mt-2 text-3xl font-semibold text-[#35281d]">{userStats.remainingSlots}</p>
          </div>
          <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-5">
            <p className="text-sm text-[#7a654e]">Quick action</p>
            {hasUnpaidPenalties ? (
              <Link
                to="/penalties"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "mt-3 w-full rounded-full"
                )}
              >
                Review penalties
              </Link>
            ) : activeUserBorrowRecords[0] ? (
              <Button
                type="button"
                variant="outline"
                className="mt-3 w-full rounded-full"
                onClick={() => {
                  const result = returnBook(activeUserBorrowRecords[0].id)
                  if (!result.ok) {
                    toast.error(result.message)
                    return
                  }

                  toast.success(result.message)
                }}
              >
                Return latest loan
              </Button>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No active books to return.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
