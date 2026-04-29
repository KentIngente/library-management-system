import { BadgeAlert, CheckCircle2, CreditCard, ReceiptText } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePayments } from "@/hooks/usePayments"
import { useSanctions } from "@/hooks/useSanctions"
import { cn } from "@/lib/utils"
import type { PaymentMethod, SanctionRecord } from "@/types"
import { formatDate } from "@/utils/dateUtils"
import { formatCurrencyPHP } from "@/utils/formatters"

const paymentMethods: PaymentMethod[] = ["GCash", "Maya", "Bank Transfer", "E-Wallet"]

export function UserPenalties() {
  const {
    currentUserSanctions,
    hasUnpaidPenalties,
    resolvedUserSanctions,
    totalUnpaidFine,
    unpaidUserSanctions,
  } = useSanctions()
  const { currentUserPayments, submitPenaltyPayment } = usePayments()
  const [selectedSanction, setSelectedSanction] = useState<SanctionRecord | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("GCash")
  const [referenceNumber, setReferenceNumber] = useState("")

  const latestPaymentBySanctionId = useMemo(() => {
    const map = new Map<string, (typeof currentUserPayments)[number]>()

    currentUserPayments.forEach((payment) => {
      if (!map.has(payment.sanctionId)) {
        map.set(payment.sanctionId, payment)
      }
    })

    return map
  }, [currentUserPayments])

  function resetPaymentForm() {
    setPaymentMethod("GCash")
    setReferenceNumber("")
  }

  function closePaymentDialog() {
    setSelectedSanction(null)
    resetPaymentForm()
  }

  function handleConfirmPayment() {
    if (!selectedSanction) {
      return
    }

    const result = submitPenaltyPayment({
      sanctionId: selectedSanction.id,
      paymentMethod,
      referenceNumber,
    })

    if (!result.ok) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    closePaymentDialog()
  }

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-4">
            <Badge
              variant="outline"
              className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1"
            >
              Penalty and Payment Center
            </Badge>
            <div className="space-y-3">
              <h3 className="text-4xl leading-tight md:text-5xl">
                Review fines and pay penalties online.
              </h3>
              <p className="max-w-2xl text-sm text-[#6c5842] md:text-base">
                Late returns beyond the 1-day grace period create sanctions automatically.
                Online payments are simulated with localStorage and use automatic payment
                clearance to restore borrowing access right away.
              </p>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-[#e8d7c2] bg-[#faf4ea] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
              Current standing
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Unpaid cases</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {unpaidUserSanctions.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Total due</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {formatCurrencyPHP(totalUnpaidFine)}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Paid instantly</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {currentUserPayments.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">
                  Borrowing access
                </p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {hasUnpaidPenalties ? "On Hold" : "Restored"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {hasUnpaidPenalties ? (
        <Card className="border-rose-200 bg-rose-50/90 shadow-[0_20px_55px_rgba(190,80,80,0.08)] backdrop-blur-xl">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-900">
                <BadgeAlert className="size-5" />
              </div>
              <div>
                <p className="text-lg font-semibold text-rose-950">
                  You have unpaid penalties. Please settle them before borrowing again.
                </p>
                <p className="mt-1 text-sm text-rose-900">
                  Pay penalties online to trigger automatic payment clearance immediately.
                </p>
              </div>
            </div>

            <Link
              to="/catalog"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full border-rose-200 bg-white text-rose-950 hover:bg-rose-100"
              )}
            >
              Back to catalog
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-3xl">Unpaid penalties</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Current sanctions that block new borrowing until paid instantly online.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {unpaidUserSanctions.length === 0 ? (
              <EmptyState
                title="No unpaid penalties"
                description="Your account is clear, so you can continue borrowing books normally."
                icon={CheckCircle2}
              />
            ) : (
              unpaidUserSanctions.map((sanction) => (
                <div
                  key={sanction.id}
                  className="space-y-4 rounded-[1.4rem] border border-rose-200 bg-rose-50/70 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2">
                      <p className="text-lg font-semibold text-rose-950">{sanction.bookTitle}</p>
                      <p className="text-sm text-rose-900">
                        Due {formatDate(sanction.dueDate)} - Returned{" "}
                        {formatDate(sanction.returnedAt)}
                      </p>
                      <p className="text-sm text-rose-900">
                        {sanction.overdueDays} overdue day
                        {sanction.overdueDays === 1 ? "" : "s"} after the 1-day grace period
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.24em] text-rose-700">
                        Fine due
                      </p>
                      <p className="mt-2 text-xl font-semibold text-rose-950">
                        {formatCurrencyPHP(sanction.fineAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#6f5b46]">
                      Borrowing access is restored immediately after automatic payment clearance.
                    </p>
                    <Button
                      type="button"
                      className="rounded-full"
                      onClick={() => {
                        setSelectedSanction(sanction)
                        resetPaymentForm()
                      }}
                    >
                      <CreditCard className="size-4" />
                      Pay Now
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-3xl">Paid penalty history</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Resolved sanctions after successful online payment or manual library clearance.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {resolvedUserSanctions.length === 0 ? (
              <EmptyState
                title="No paid penalty history yet"
                description="Paid or cleared sanctions will appear here after they are resolved."
                icon={ReceiptText}
              />
            ) : (
              resolvedUserSanctions.map((sanction) => {
                const latestPayment = latestPaymentBySanctionId.get(sanction.id)

                return (
                  <div
                    key={sanction.id}
                    className="rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-lg font-semibold text-[#35281d]">
                            {sanction.bookTitle}
                          </p>
                          <Badge
                            className={
                              sanction.status === "Paid"
                                ? "rounded-full bg-emerald-100 text-emerald-900"
                                : "rounded-full bg-slate-200 text-slate-900"
                            }
                          >
                            {sanction.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-[#6f5b46]">
                          Returned {formatDate(sanction.returnedAt)} - {sanction.overdueDays} overdue
                          day{sanction.overdueDays === 1 ? "" : "s"}
                        </p>
                        <p className="text-sm text-[#6f5b46]">
                          {latestPayment
                            ? `Paid via ${latestPayment.paymentMethod} - Ref ${latestPayment.referenceNumber}`
                            : "Resolved through library clearance."}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3 text-right">
                        <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Fine</p>
                        <p className="mt-2 text-lg font-semibold text-[#35281d]">
                          {formatCurrencyPHP(sanction.fineAmount)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-3xl">Payment activity</CardTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            Every successful payment saved on this device for the current demo account.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentUserPayments.length === 0 ? (
            <EmptyState
              title="No payment activity yet"
              description="Once you pay penalties online, each payment will appear here instantly."
              icon={CreditCard}
            />
          ) : (
            currentUserPayments.map((payment) => {
              const sanction = currentUserSanctions.find((item) => item.id === payment.sanctionId)

              return (
                <div
                  key={payment.id}
                  className="flex flex-col gap-3 rounded-[1.4rem] border border-[#eadbc7] bg-[#fcf8f2] p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#35281d]">
                        {sanction?.bookTitle ?? "Linked sanction"}
                      </p>
                      <Badge className="rounded-full bg-emerald-100 text-emerald-900">
                        {payment.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-[#6f5b46]">
                      {payment.paymentMethod} - Ref {payment.referenceNumber}
                    </p>
                    <p className="text-sm text-[#6f5b46]">Paid {formatDate(payment.paidAt)}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Amount</p>
                    <p className="mt-2 text-lg font-semibold text-[#35281d]">
                      {formatCurrencyPHP(payment.amount)}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedSanction)}
        onOpenChange={(open) => (!open ? closePaymentDialog() : null)}
      >
        <DialogContent className="max-w-[calc(100%-1rem)] rounded-[1.6rem] bg-[#fffdf9] p-0 sm:max-w-xl">
          <div className="space-y-6 p-6">
            <DialogHeader className="space-y-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1"
              >
                Online Penalty Payment
              </Badge>
              <div className="space-y-2">
                <DialogTitle className="text-3xl">Pay penalty online</DialogTitle>
                <DialogDescription className="text-sm text-[#6c5842]">
                  Simulate an online payment using localStorage only. Automatic payment
                  clearance will mark the sanction as paid instantly.
                </DialogDescription>
              </div>
            </DialogHeader>

            {selectedSanction ? (
              <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#faf4ea] p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold text-[#35281d]">
                      {selectedSanction.bookTitle}
                    </p>
                    <p className="text-sm text-[#6f5b46]">
                      Due {formatDate(selectedSanction.dueDate)} - Returned{" "}
                      {formatDate(selectedSanction.returnedAt)}
                    </p>
                    <p className="text-sm text-[#6f5b46]">
                      {selectedSanction.overdueDays} overdue day
                      {selectedSanction.overdueDays === 1 ? "" : "s"} after grace period
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Amount</p>
                    <p className="mt-2 text-xl font-semibold text-[#35281d]">
                      {formatCurrencyPHP(selectedSanction.fineAmount)}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment method</Label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
                  className="h-12 rounded-xl border border-input bg-white px-3 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
                >
                  {paymentMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference-number">Reference number</Label>
                <Input
                  id="reference-number"
                  value={referenceNumber}
                  onChange={(event) => setReferenceNumber(event.target.value)}
                  placeholder="Enter your payment reference number"
                  className="h-12 rounded-xl bg-white/90"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={closePaymentDialog}
              >
                Cancel
              </Button>
              <Button type="button" className="w-full sm:w-auto" onClick={handleConfirmPayment}>
                <CreditCard className="size-4" />
                Confirm Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
