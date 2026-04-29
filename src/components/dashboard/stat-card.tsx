import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const tones = {
  cream: "bg-white/84 text-[#2d2117]",
  beige: "bg-[#faf3e7] text-[#2d2117]",
  navy: "bg-[#1f2534] text-[#f7eddc]",
}

interface StatCardProps {
  title: string
  value: number | string
  detail: string
  icon: LucideIcon
  tone?: keyof typeof tones
}

export function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  tone = "cream",
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "border-white/70 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl",
        tones[tone]
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-2">
          <p className={cn("text-sm", tone === "navy" ? "text-[#d8c7af]" : "text-[#7a654e]")}>
            {title}
          </p>
          <p className="text-4xl font-semibold">{value}</p>
        </div>
        <div
          className={cn(
            "flex size-11 items-center justify-center rounded-2xl",
            tone === "navy" ? "bg-white/10 text-[#f7eddc]" : "bg-[#f2e5d3] text-[#6b5135]"
          )}
        >
          <Icon className="size-5" />
        </div>
      </CardHeader>
      <CardContent>
        <p className={cn("text-sm", tone === "navy" ? "text-[#d8c7af]" : "text-[#7a654e]")}>
          {detail}
        </p>
      </CardContent>
    </Card>
  )
}
