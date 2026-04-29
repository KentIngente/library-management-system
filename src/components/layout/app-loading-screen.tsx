import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function AppLoadingScreen() {
  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top_left,rgba(206,184,138,0.20),transparent_24%),linear-gradient(180deg,#f7f2e8_0%,#f1e7d8_100%)] p-4 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100svh-2rem)] max-w-7xl gap-4 lg:grid-cols-[290px_1fr]">
        <Card className="border-[#ccb795]/50 bg-[#1f2534] text-white shadow-[0_25px_60px_rgba(18,24,37,0.24)]">
          <CardContent className="space-y-6 p-5">
            <Skeleton className="h-10 w-40 rounded-full bg-white/15" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-3/4 rounded-xl bg-white/15" />
              <Skeleton className="h-4 w-full rounded-xl bg-white/10" />
              <Skeleton className="h-4 w-5/6 rounded-xl bg-white/10" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-[1.4rem] bg-white/10" />
              <Skeleton className="h-20 w-full rounded-[1.4rem] bg-white/10" />
              <Skeleton className="h-20 w-full rounded-[1.4rem] bg-white/10" />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-white/70 bg-white/75 backdrop-blur-xl">
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="h-12 w-2/3 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-xl" />
            </CardHeader>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="border-white/70 bg-white/80">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-4 w-28 rounded-full" />
                  <Skeleton className="h-10 w-20 rounded-xl" />
                  <Skeleton className="h-4 w-full rounded-xl" />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <Card key={index} className="border-white/70 bg-white/80">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-8 w-56 rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-[1.4rem]" />
                  <Skeleton className="h-24 w-full rounded-[1.4rem]" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
