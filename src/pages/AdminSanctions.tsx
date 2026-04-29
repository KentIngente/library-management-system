import { BadgeAlert, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { usePayments } from "@/hooks/usePayments"
import { useSanctions } from "@/hooks/useSanctions"
import { formatDate } from "@/utils/dateUtils"
import { formatCurrencyPHP } from "@/utils/formatters"

export function AdminSanctions() {
  const { allPayments } = usePayments()
  const { allSanctions } = useSanctions()
  const [searchValue, setSearchValue] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const latestPaymentBySanctionId = useMemo(() => {
    const map = new Map<string, (typeof allPayments)[number]>()

    allPayments
      .slice()
      .sort((left, right) => new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime())
      .forEach((payment) => {
        if (!map.has(payment.sanctionId)) {
          map.set(payment.sanctionId, payment)
        }
      })

    return map
  }, [allPayments])

  const filteredSanctions = useMemo(
    () =>
      allSanctions.filter((sanction) => {
        const matchesSearch =
          sanction.userName.toLowerCase().includes(searchValue.toLowerCase()) ||
          sanction.bookTitle.toLowerCase().includes(searchValue.toLowerCase())
        const matchesStatus = selectedStatus === "all" || sanction.status === selectedStatus

        return matchesSearch && matchesStatus
      }),
    [allSanctions, searchValue, selectedStatus]
  )

  const totalUnpaid = allSanctions
    .filter((sanction) => sanction.status === "Unpaid")
    .reduce((total, sanction) => total + sanction.fineAmount, 0)

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-4">
            <Badge
              variant="outline"
              className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1"
            >
              Late Return Sanctions
            </Badge>
            <div className="space-y-3">
              <h3 className="text-4xl leading-tight md:text-5xl">
                Review paid and unpaid penalty records from overdue returns.
              </h3>
              <p className="max-w-2xl text-sm text-[#6c5842] md:text-base">
                Every late return beyond the 1-day grace period creates a sanction automatically,
                charging PHP 10 per overdue day. Once a student pays penalties online, the system
                applies automatic payment clearance immediately.
              </p>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-[#e8d7c2] bg-[#faf4ea] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
              Open balance
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Unpaid cases</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {allSanctions.filter((sanction) => sanction.status === "Unpaid").length}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Total unpaid</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {formatCurrencyPHP(totalUnpaid)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Search and filter sanctions</CardTitle>
          <p className="text-sm text-muted-foreground">
            Search by user or title, then review sanction status and the payment method used.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by user or book title"
              className="h-11 rounded-xl bg-white/85 pl-10"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="h-11 rounded-xl border border-input bg-white/85 px-3 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
            aria-label="Filter sanctions by status"
          >
            <option value="all">All statuses</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
            <option value="Cleared">Cleared</option>
          </select>
        </CardContent>
      </Card>

      {filteredSanctions.length === 0 ? (
        <EmptyState
          title="No sanctions found"
          description="Late return penalties will appear here after overdue books are returned."
          icon={BadgeAlert}
        />
      ) : (
        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[#eadbc7] bg-[#faf4e9] text-[#6b5135]">
                <tr>
                  <th className="px-5 py-4 font-medium">User</th>
                  <th className="px-5 py-4 font-medium">Book</th>
                  <th className="px-5 py-4 font-medium">Due Date</th>
                  <th className="px-5 py-4 font-medium">Returned</th>
                  <th className="px-5 py-4 font-medium">Overdue Days</th>
                  <th className="px-5 py-4 font-medium">Fine</th>
                  <th className="px-5 py-4 font-medium">Payment Method</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSanctions.map((sanction) => {
                  const linkedPayment = latestPaymentBySanctionId.get(sanction.id)

                  return (
                    <tr key={sanction.id} className="border-b border-[#f1e7d8] last:border-b-0">
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#35281d]">{sanction.userName}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#35281d]">{sanction.bookTitle}</p>
                      </td>
                      <td className="px-5 py-4 text-[#6f5b46]">{formatDate(sanction.dueDate)}</td>
                      <td className="px-5 py-4 text-[#6f5b46]">{formatDate(sanction.returnedAt)}</td>
                      <td className="px-5 py-4 text-[#6f5b46]">{sanction.overdueDays}</td>
                      <td className="px-5 py-4 font-medium text-[#35281d]">
                        {formatCurrencyPHP(sanction.fineAmount)}
                      </td>
                      <td className="px-5 py-4">
                        {linkedPayment ? (
                          <div className="space-y-1">
                            <p className="font-medium text-[#35281d]">
                              {linkedPayment.paymentMethod}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Ref {linkedPayment.referenceNumber}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[#6f5b46]">Not paid yet</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          className={
                            sanction.status === "Unpaid"
                              ? "rounded-full bg-rose-100 text-rose-900"
                              : sanction.status === "Paid"
                                ? "rounded-full bg-emerald-100 text-emerald-900"
                                : "rounded-full bg-slate-200 text-slate-900"
                          }
                        >
                          {sanction.status}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
