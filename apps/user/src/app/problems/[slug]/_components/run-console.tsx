import type { ReactNode } from "react";

import type { CodeRunResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function RunConsole({ data }: { data: CodeRunResult }) {
  const { result, error_message } = data.data;

  return (
    <div className="space-y-4 p-4">
      <OutputBlock label="stdout">
        {result || (
          <span className="text-muted-foreground font-sans text-xs">
            No output. Add console.log statements to see values here.
          </span>
        )}
      </OutputBlock>

      {error_message && (
        <OutputBlock label="stderr" className="text-destructive">
          {error_message}
        </OutputBlock>
      )}
    </div>
  );
}

function OutputBlock({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-muted-foreground text-xs font-medium">{label}</h3>
      <pre
        className={cn(
          "bg-background overflow-x-auto rounded-md border px-3 py-2 font-mono text-[13px] whitespace-pre-wrap",
          className,
        )}
      >
        {children}
      </pre>
    </section>
  );
}
