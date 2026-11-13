import { cn, formatDifficulty } from "@/lib/utils";

const TONE: Record<string, string> = {
  EASY: "text-success",
  MEDIUM: "text-warning",
  HARD: "text-destructive",
};

export function DifficultyBadge({
  difficulty,
  className,
}: {
  difficulty?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        (difficulty && TONE[difficulty]) ?? "text-muted-foreground",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {formatDifficulty(difficulty ?? "")}
    </span>
  );
}
