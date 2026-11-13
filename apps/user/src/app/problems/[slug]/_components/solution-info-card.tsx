"use client";

import { useQuery } from "@tanstack/react-query";

import { CodeTabs } from "@/components/animate-ui/components/animate/code-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSolutionsByProblemID } from "@/lib/solution";
import type { Problem } from "@/lib/types";

interface SolutionInfoCardProps {
  problem?: Problem;
  isErrorProblem: boolean;
}

export default function SolutionInfoCard({
  problem,
  isErrorProblem,
}: SolutionInfoCardProps) {
  const {
    data: solutions,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["solution", problem?.id],
    queryFn: () => getSolutionsByProblemID(problem!.id),
    enabled: !!problem,
  });

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy aria-label="Loading solutions">
        <Skeleton className="h-[200px] w-full rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-2/3" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError || isErrorProblem) {
    return <Message>Couldn&apos;t load solutions. Please try again.</Message>;
  }

  if (!solutions || solutions.data.length === 0) {
    return <Message>No solutions for this problem yet.</Message>;
  }

  const multiple = solutions.data.length > 1;

  return (
    <Tabs defaultValue="0" className="gap-5">
      {multiple && (
        <TabsList className="h-auto gap-2 bg-transparent p-0">
          {solutions.data.map((sol, index) => (
            <TabsTrigger
              key={sol.id}
              value={String(index)}
              aria-label={`Solution ${index + 1}`}
              className="data-[state=active]:border-foreground data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground size-8 flex-none rounded-full border-border text-xs"
            >
              {index + 1}
            </TabsTrigger>
          ))}
        </TabsList>
      )}

      {solutions.data.map((sol, index) => (
        <TabsContent
          key={sol.id}
          value={String(index)}
          className="flex flex-col gap-6"
        >
          <CodeTabs lang="js" codes={{ Javascript: sol.code }} />

          <Section title="Trick">
            {sol.code_explanation || "No trick provided."}
          </Section>

          <Section title="Notes">{sol.notes || "No notes provided."}</Section>

          <dl className="grid gap-4 sm:grid-cols-3">
            <Meta label="Time complexity" value={sol.time_complexity} />
            <Meta label="Space complexity" value={sol.space_complexity} />
            <Meta label="Difficulty" value={sol.difficulty_level} />
          </dl>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
        {title}
      </h3>
      <div className="text-sm leading-relaxed whitespace-pre-line">
        {children}
      </div>
    </section>
  );
}

function Meta({ label, value }: { label: string; value?: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-mono text-sm">{value || "—"}</dd>
    </div>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground text-sm">{children}</p>;
}
