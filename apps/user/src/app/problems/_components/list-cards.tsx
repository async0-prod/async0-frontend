"use client";

import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import { getCardAnalytics } from "@/lib/analytics";
import { ease } from "@/lib/motion";
import type { List } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ListCardsProps {
  lists: { data: List[] };
  selectedList: number;
  setSelectedList: (index: number) => void;
}

export default function ListCards({
  lists,
  selectedList,
  setSelectedList,
}: ListCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {lists.data.map((list, index) => (
        <ListCard
          key={list.id}
          list={list}
          selected={selectedList === index}
          onSelect={() => setSelectedList(index)}
        />
      ))}
    </div>
  );
}

function ListCard({
  list,
  selected,
  onSelect,
}: {
  list: List;
  selected: boolean;
  onSelect: () => void;
}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["analytics", list.id],
    queryFn: () => getCardAnalytics(list.id),
    staleTime: 1000 * 60 * 5,
  });
  const stats = data?.data;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "bg-card flex cursor-pointer flex-col gap-4 rounded-xl border p-5 text-left outline-none",
        "transition-[border-color,box-shadow] duration-(--duration-fast) ease-out",
        "hover:border-foreground/25 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        selected && "border-foreground/60 hover:border-foreground/60 shadow-sm",
      )}
    >
      <span className="block space-y-0.5">
        <span className="block text-lg font-semibold">{list.name}</span>
        <span className="text-muted-foreground block text-xs">
          {stats
            ? `${stats.total_questions} problems · ${stats.total_solutions} solutions · ${stats.total_user_attempts} attempts`
            : `${list.total_problems} problems`}
        </span>
      </span>

      {isLoading ? (
        <span className="flex items-center gap-5">
          <Skeleton className="size-20 shrink-0 rounded-full" />
          <span className="block flex-1 space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-2/3" />
          </span>
        </span>
      ) : isError || !stats ? (
        <span className="text-muted-foreground block text-xs">
          Progress is unavailable right now.
        </span>
      ) : (
        <span className="flex items-center gap-5">
          <ProgressRing solved={stats.total_solved} total={stats.total_questions} />
          <span className="block flex-1 space-y-1.5 text-sm">
            <DifficultyRow
              label="Easy"
              tone="text-success"
              solved={stats.total_easy_solved}
              total={stats.total_easy_q}
            />
            <DifficultyRow
              label="Medium"
              tone="text-warning"
              solved={stats.total_medium_solved}
              total={stats.total_medium_q}
            />
            <DifficultyRow
              label="Hard"
              tone="text-destructive"
              solved={stats.total_hard_solved}
              total={stats.total_hard_q}
            />
          </span>
        </span>
      )}
    </button>
  );
}

function DifficultyRow({
  label,
  tone,
  solved,
  total,
}: {
  label: string;
  tone: string;
  solved: number;
  total: number;
}) {
  return (
    <span className="flex items-center justify-between">
      <span className={tone}>{label}</span>
      <span className="text-muted-foreground tabular-nums">
        {solved}/{total}
      </span>
    </span>
  );
}

function ProgressRing({ solved, total }: { solved: number; total: number }) {
  const reduceMotion = useReducedMotion();
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? solved / total : 0;
  const offset = circumference * (1 - progress);

  return (
    <span
      role="img"
      aria-label={`${solved} of ${total} solved`}
      className="relative block size-20 shrink-0"
    >
      <svg viewBox="0 0 80 80" className="size-full -rotate-90">
        <circle
          cx={40}
          cy={40}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          className="opacity-10"
        />
        <motion.circle
          cx={40}
          cy={40}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          strokeLinecap={progress > 0 ? "round" : "butt"}
          strokeDasharray={circumference}
          initial={reduceMotion ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: ease.outQuart }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        <span className="text-base font-semibold tabular-nums">{solved}</span>
        <span className="text-muted-foreground text-[10px] tabular-nums">
          /{total}
        </span>
      </span>
    </span>
  );
}
