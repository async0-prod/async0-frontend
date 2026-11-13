"use client";

import type { ReactNode } from "react";
import { Loader2, SquareTerminal, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useModKey } from "@/hooks/use-mod-key";
import type { CodeRunResult, CodeSubmitResult } from "@/lib/types";
import RunConsole from "./run-console";
import SubmitConsole from "./submit-console";

export type ConsoleMode = "run" | "submit" | null;

interface EditorConsoleProps {
  consoleMode: ConsoleMode;
  clearConsole: () => void;
  problemRunResult: CodeRunResult | null;
  problemSubmitResult: CodeSubmitResult | null;
  isRunPending: boolean;
  isSubmitPending: boolean;
}

export default function EditorConsole({
  consoleMode,
  clearConsole,
  problemRunResult,
  problemSubmitResult,
  isRunPending,
  isSubmitPending,
}: EditorConsoleProps) {
  const mod = useModKey();
  const isPending =
    (consoleMode === "run" && isRunPending) ||
    (consoleMode === "submit" && isSubmitPending);

  let body: ReactNode;
  if (isPending) {
    body = (
      <ConsoleMessage>
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {consoleMode === "run" ? "Running your code…" : "Running all testcases…"}
      </ConsoleMessage>
    );
  } else if (consoleMode === "run" && problemRunResult) {
    body = <RunConsole data={problemRunResult} />;
  } else if (consoleMode === "submit" && problemSubmitResult) {
    body = <SubmitConsole data={problemSubmitResult} />;
  } else {
    body = (
      <ConsoleMessage>
        Submit with <Kbd>{mod} ⇧ ↵</Kbd> — results show up here.
      </ConsoleMessage>
    );
  }

  return (
    <div id="editor-console" className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b px-3">
        <SquareTerminal className="text-muted-foreground size-3.5" aria-hidden />
        <h2 className="text-xs font-medium">Console</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={clearConsole}
          disabled={!consoleMode || isPending}
          aria-label="Clear console"
          className="text-muted-foreground hover:text-foreground ml-auto size-7"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        aria-live="polite"
      >
        {body}
      </div>
    </div>
  );
}

function ConsoleMessage({ children }: { children: ReactNode }) {
  return (
    <div className="text-muted-foreground flex h-full min-h-20 items-center justify-center gap-2 px-4 text-center text-xs">
      {children}
    </div>
  );
}
