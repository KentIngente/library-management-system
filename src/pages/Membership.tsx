import { Check, Crown, GraduationCap, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBooks } from "@/hooks/useBooks"
import { cn } from "@/lib/utils"

export function Membership() {
  const { activePlan, plans, selectMembershipPlan, userStats } = useBooks()

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/84 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <Badge variant="outline" className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1">
              Membership Simulation
            </Badge>
            <div className="space-y-3">
              <h3 className="text-4xl leading-tight md:text-5xl">
                Demonstrate plan tiers without any payment flow.
              </h3>
              <p className="max-w-2xl text-sm text-[#6c5842] md:text-base">
                Switching plans updates the logged-in student account in localStorage and instantly
                changes the active borrowing limit used by the catalog.
              </p>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-[#e8d7c2] bg-[#faf4ea] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8d6f49]">
              Current plan
            </p>
            <h4 className="mt-3 text-3xl">{activePlan.name}</h4>
            <p className="mt-3 text-sm text-[#6c5842]">{activePlan.description}</p>
            <div className="mt-5 grid gap-3">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Active loans</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">
                  {userStats.activeLoans}/{activePlan.borrowLimit}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Remaining slots</p>
                <p className="mt-2 text-xl font-semibold text-[#35281d]">{userStats.remainingSlots}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-5 xl:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === activePlan.id
          const Icon =
            plan.id === "premium" ? Crown : plan.id === "student" ? GraduationCap : Sparkles

          return (
            <Card
              key={plan.id}
              className={cn(
                "border-2 transition-transform duration-300 hover:-translate-y-1",
                plan.accentClassName,
                isCurrent ? "ring-2 ring-[#8d6f49]" : ""
              )}
            >
              <CardHeader className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-white/12">
                    <Icon className="size-5" />
                  </div>
                  {isCurrent ? (
                    <Badge className="rounded-full bg-[#d9be8f] text-[#35281d]">Current</Badge>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <CardTitle className="text-3xl">{plan.name}</CardTitle>
                  <p className={plan.id === "premium" ? "text-[#e7d8c0]" : "text-[#6c5842]"}>
                    {plan.description}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3">
                  <div className="rounded-[1.2rem] bg-white/75 px-4 py-3 text-[#35281d]">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Borrow limit</p>
                    <p className="mt-2 text-2xl font-semibold">{plan.borrowLimit} books</p>
                  </div>
                  <div className="rounded-[1.2rem] bg-white/75 px-4 py-3 text-[#35281d]">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#8d6f49]">Due period</p>
                    <p className="mt-2 text-2xl font-semibold">{plan.dueDays} days</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3 text-sm">
                      <div className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-white/75 text-[#6b5135]">
                        <Check className="size-3.5" />
                      </div>
                      <p className={plan.id === "premium" ? "text-[#f7eddc]" : "text-[#6c5842]"}>
                        {feature}
                      </p>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  size="lg"
                  variant={isCurrent ? "secondary" : "default"}
                  className={cn(
                    "h-12 w-full rounded-full text-base",
                    plan.id === "premium" && !isCurrent
                      ? "bg-[#d9be8f] text-[#1f2534] hover:bg-[#d0b17c]"
                      : ""
                  )}
                  onClick={() => {
                    const result = selectMembershipPlan(plan.id)
                    if (!result.ok) {
                      toast.error(result.message)
                      return
                    }

                    toast.success(result.message)
                  }}
                >
                  {isCurrent ? "Current plan" : `Switch to ${plan.name}`}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </div>
  )
}
