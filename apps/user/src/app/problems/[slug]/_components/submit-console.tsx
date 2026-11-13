"use client";

import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import type { CodeSubmitResult, TestcaseResult } from "@/lib/types";
import { blurSlide, duration, ease } from "@/lib/motion";
import { cn, formatMemory } from "@/lib/utils";

type Verdict = { label: string; tone: string; Icon: LucideIcon };

const ACCEPTED: Verdict = {
  label: "Accepted",
  tone: "text-success",
  Icon: CheckCircle2,
};

/** Judge0 status ids. */
const VERDICTS: Record<number, Verdict> = {
  1: { label: "In queue", tone: "text-muted-foreground", Icon: Clock },
  2: { label: "Processing", tone: "text-muted-foreground", Icon: Clock },
  3: ACCEPTED,
  4: { label: "Wrong answer", tone: "text-destructive", Icon: XCircle },
  5: { label: "Time limit exceeded", tone: "text-warning", Icon: Clock },
  6: { label: "Compilation error", tone: "text-destructive", Icon: AlertCircle },
};
const RUNTIME_ERROR: Verdict = {
  label: "Runtime error",
  tone: "text-destructive",
  Icon: AlertCircle,
};

export default function SubmitConsole({ data }: { data: CodeSubmitResult }) {
  const result = data.data;
  if (!result) {
    return (
      <p className="text-muted-foreground p-4 text-center text-xs">
        The judge didn&apos;t return a result. Please try submitting again.
      </p>
    );
  }

  const verdict = VERDICTS[result.overall_status_id] ?? {
    ...RUNTIME_ERROR,
    label: result.overall_status || RUNTIME_ERROR.label,
  };

  return (
    <div className="space-y-4 p-4">
      <motion.div
        key={`${result.overall_status_id}-${result.passed_testcases}`}
        variants={blurSlide}
        initial="initial"
        animate="animate"
        transition={{ duration: duration.base, ease: ease.outQuart }}
        className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
      >
        <h3 className={cn("text-lg font-semibold", verdict.tone)}>
          {verdict.label}
        </h3>
        <span className="text-muted-foreground text-sm tabular-nums">
          {result.passed_testcases}/{result.total_testcases} testcases passed
        </span>
      </motion.div>

      <ol className="divide-y rounded-lg border">
        {result.testcases_results.map((tc, i) => (
          <TestcaseRow key={i} tc={tc} index={i} />
        ))}
      </ol>
    </div>
  );
}

function TestcaseRow({ tc, index }: { tc: TestcaseResult; index: number }) {
  const v = tc.tc_pass
    ? ACCEPTED
    : (VERDICTS[tc.tc_status_id] ?? RUNTIME_ERROR);
  const showDiff = !tc.tc_pass && tc.tc_status_id === 4;

  return (
    <li className="px-3 py-2.5 text-sm">
      <div className="flex items-center gap-2">
        <v.Icon className={cn("size-4 shrink-0", v.tone)} aria-hidden />
        <span className="font-medium">Testcase {index + 1}</span>
        <span className="sr-only">{tc.tc_pass ? "passed" : v.label}</span>
        <span className="text-muted-foreground ml-auto flex gap-3 text-xs tabular-nums">
          {tc.tc_time != null && <span>{tc.tc_time}s</span>}
          {tc.tc_memory ? <span>{formatMemory(tc.tc_memory)}</span> : null}
        </span>
      </div>

      {showDiff && (
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <OutputCell label="Expected" value={tc.tc_expected_output} />
          <OutputCell label="Your output" value={tc.tc_output} />
        </dl>
      )}
    </li>
  );
}

function OutputCell({ label, value }: { label: string; value?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground mb-1 text-xs">{label}</dt>
      <dd className="bg-background rounded-md border px-2 py-1.5 font-mono text-xs break-all whitespace-pre-wrap">
        {value?.trim() ? value : <span className="text-muted-foreground">(empty)</span>}
      </dd>
    </div>
  );
}
