"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Check, ExternalLink, Hourglass, X } from "lucide-react";

import { DifficultyBadge } from "@/components/difficulty-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTestcasesByProblemID } from "@/lib/testcase";
import type {
  CodeSubmitResult,
  Problem,
  Testcase,
  TestcaseResult,
} from "@/lib/types";
import { cn, unescapeCode } from "@/lib/utils";

export default function ProblemInfoCard({
  problem,
  isProblemLoading,
  isErrorProblem,
  problemSubmitResult,
}: {
  problem?: Problem;
  isProblemLoading: boolean;
  isErrorProblem: boolean;
  problemSubmitResult: CodeSubmitResult | null;
}) {
  const {
    data: testcases,
    isLoading: isLoadingTestcases,
    isError: isErrorTestcases,
  } = useQuery({
    queryKey: ["testcase", problem?.id],
    queryFn: () => getTestcasesByProblemID(problem!.id),
    enabled: !!problem,
  });

  if (isProblemLoading) return <ProblemSkeleton />;

  if (isErrorProblem || !problem) {
    return (
      <p className="text-destructive flex items-center gap-2 text-sm">
        <AlertCircle className="size-4" aria-hidden />
        Failed to load this problem. Please refresh to try again.
      </p>
    );
  }

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight text-balance">
          {problem.name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <DifficultyBadge difficulty={problem.difficulty} />
          {problem.link && (
            <a
              href={problem.link}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline"
            >
              View on NeetCode
              <ExternalLink className="size-3" aria-hidden />
            </a>
          )}
        </div>
      </header>

      <div className="text-[15px] leading-relaxed text-pretty whitespace-pre-line">
        {problem.description}
      </div>

      <section className="space-y-3">
        <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
          Examples
        </h2>

        {isLoadingTestcases &&
          [0, 1].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)}

        {isErrorTestcases && (
          <p className="text-destructive flex items-center gap-2 text-sm">
            <AlertCircle className="size-4" aria-hidden />
            Failed to load testcases.
          </p>
        )}

        {testcases?.data.map((testcase, i) => (
          <TestCaseBlock
            key={testcase.id}
            testcase={testcase}
            result={problemSubmitResult?.data?.testcases_results[i] ?? null}
            index={i}
          />
        ))}
      </section>
    </article>
  );
}

function TestCaseBlock({
  testcase,
  result,
  index,
}: {
  testcase: Testcase;
  result: TestcaseResult | null;
  index: number;
}) {
  const status = !result
    ? null
    : result.tc_pass
      ? { label: "Passed", tone: "text-success", border: "border-success/40", Icon: Check }
      : result.tc_status_id === 5
        ? { label: "Time limit", tone: "text-warning", border: "border-warning/40", Icon: Hourglass }
        : { label: "Failed", tone: "text-destructive", border: "border-destructive/40", Icon: X };

  return (
    <div
      className={cn(
        "bg-background/60 rounded-lg border p-3 transition-colors duration-(--duration-base)",
        status?.border,
      )}
    >
      <div className="mb-2 flex items-center justify-between text-xs font-medium">
        <span>Example {index + 1}</span>
        {status && (
          <span className={cn("flex items-center gap-1", status.tone)}>
            <status.Icon className="size-3.5" aria-hidden />
            {status.label}
          </span>
        )}
      </div>
      <pre className="overflow-x-auto font-mono text-[13px] break-words whitespace-pre-wrap">
        {`${unescapeCode(testcase.ui) ?? ""}`}
      </pre>
      <pre className="text-muted-foreground mt-1 overflow-x-auto font-mono text-[13px] whitespace-pre-wrap">
        {`Output: ${unescapeCode(testcase.output) ?? ""}`}
      </pre>
    </div>
  );
}

function ProblemSkeleton() {
  return (
    <div className="space-y-4" aria-busy aria-label="Loading problem">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-3 w-16" />
      <div className="space-y-2 pt-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <Skeleton className="mt-6 h-20 w-full rounded-lg" />
      <Skeleton className="h-20 w-full rounded-lg" />
    </div>
  );
}
