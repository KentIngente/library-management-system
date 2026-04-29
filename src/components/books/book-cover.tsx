import { cn } from "@/lib/utils"

const categoryStyles: Record<string, string> = {
  Technology: "from-[#10182b] via-[#24385e] to-[#3f6f9f] text-white",
  Entrepreneurship: "from-[#4f3120] via-[#8d5b2f] to-[#d4aa63] text-white",
  Design: "from-[#3a2734] via-[#7c4e65] to-[#d2a7a0] text-white",
  Literature: "from-[#42291f] via-[#7b5140] to-[#d6ad86] text-white",
  Leadership: "from-[#1f2d2e] via-[#456967] to-[#9cb7a6] text-white",
  Sustainability: "from-[#203025] via-[#3a694f] to-[#9fc58d] text-white",
  Education: "from-[#202345] via-[#4d5a9f] to-[#b0b9ea] text-white",
  Marketing: "from-[#3f2a23] via-[#86513f] to-[#d49d75] text-white",
}

interface BookCoverProps {
  title: string
  category: string
  coverImage?: string
  className?: string
}

function shortenTitle(title: string) {
  return title.split(" ").slice(0, 3).join(" ")
}

export function BookCover({ title, category, coverImage, className }: BookCoverProps) {
  if (coverImage) {
    return (
      <img
        src={coverImage}
        alt={`${title} cover`}
        className={cn("h-full w-full rounded-[1.2rem] object-cover", className)}
      />
    )
  }

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col justify-between rounded-[1.2rem] bg-gradient-to-br p-4",
        categoryStyles[category] ?? "from-[#1f2534] via-[#5f503f] to-[#d4aa63] text-white",
        className
      )}
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/75">
        {category}
      </span>
      <div className="space-y-1">
        <p className="font-heading text-xl leading-tight text-white">{shortenTitle(title)}</p>
        <p className="text-xs text-white/75">Library Hub Collection</p>
      </div>
    </div>
  )
}
