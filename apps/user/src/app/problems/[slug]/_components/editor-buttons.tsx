"use client";

import { ChevronUp, Loader2, Play, Send, SquareTerminal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useModKey } from "@/hooks/use-mod-key";
import { cn } from "@/lib/utils";

type EditorButtonsProps = {
  isConsoleOpen: boolean;
  toggleConsole: () => void;
  onRun: () => void;
  onSubmit: () => void;
  isRunPending: boolean;
  isSubmitPending: boolean;
};

export default function EditorButtons({
  isConsoleOpen,
  toggleConsole,
  onRun,
  onSubmit,
  isRunPending,
  isSubmitPending,
}: EditorButtonsProps) {
  const mod = useModKey();
  const busy = isRunPending || isSubmitPending;

  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-t px-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleConsole}
        aria-expanded={isConsoleOpen}
        aria-controls="editor-console"
        className="text-muted-foreground hover:text-foreground"
      >
        <SquareTerminal />
        Console
        <ChevronUp
          aria-hidden
          className={cn(
            "ease-out-quart transition-transform duration-(--duration-fast)",
            isConsoleOpen && "rotate-180",
          )}
        />
      </Button>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRun}
          disabled={busy}
          aria-keyshortcuts="Control+Enter Meta+Enter"
        >
          {isRunPending ? <Loader2 className="animate-spin" /> : <Play />}
          Run
          <Kbd className="hidden xl:inline-flex">{mod} ↵</Kbd>
        </Button>

        <Button
          size="sm"
          onClick={onSubmit}
          disabled={busy}
          aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter"
        >
          {isSubmitPending ? <Loader2 className="animate-spin" /> : <Send />}
          {isSubmitPending ? "Submitting" : "Submit"}
          <Kbd className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground/80 hidden xl:inline-flex">
            {mod} ⇧ ↵
          </Kbd>
        </Button>
      </div>
    </div>
  );
}
