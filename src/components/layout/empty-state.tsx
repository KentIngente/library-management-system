import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardTitle } from "@/components/ui/card"

interface EmptyStateProps {
  title: string
  description: string
  icon: LucideIcon
}

export function EmptyState({ title, description, icon: Icon }: EmptyStateProps) {
  return (
    <Card className="border-dashed border-[#ccb795] bg-white/80 backdrop-blur-xl">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#f4ebdc] text-[#6b5135]">
          <Icon className="size-6" />
        </div>
        <div className="w-full max-w-xl space-y-2 text-center">
          <CardTitle className="text-2xl leading-tight">{title}</CardTitle>
          <p className="max-w-lg text-sm text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}
