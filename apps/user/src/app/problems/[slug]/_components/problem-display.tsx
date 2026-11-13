"use client";

import { FileText, History, Lightbulb } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CodeSubmitResult, Problem } from "@/lib/types";
import ProblemInfoCard from "./problem-info-card";
import SolutionInfoCard from "./solution-info-card";
import SubmissionInfoCard from "./submission-info-card";

const TABS = [
  { value: "problem", icon: FileText, label: "Problem" },
  { value: "solution", icon: Lightbulb, label: "Solutions" },
  { value: "submission", icon: History, label: "Submissions" },
] as const;

export default function ProblemDisplay({
  problem,
  isLoadingProblem,
  isErrorProblem,
  problemSubmitResult,
}: {
  problem?: Problem;
  isLoadingProblem: boolean;
  isErrorProblem: boolean;
  problemSubmitResult: CodeSubmitResult | null;
}) {
  return (
    <Tabs defaultValue="problem" className="gap-0">
      <TabsList className="bg-card/90 supports-[backdrop-filter]:bg-card/75 sticky top-0 z-10 h-11 w-full justify-start gap-1 rounded-none border-b p-0 px-2 backdrop-blur-sm">
        {TABS.map(({ value, icon: Icon, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="data-[state=active]:border-foreground h-full flex-none rounded-none border-0 border-b-2 border-transparent px-2.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent"
          >
            <Icon aria-hidden />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="problem" className="p-5">
        <ProblemInfoCard
          problem={problem}
          isProblemLoading={isLoadingProblem}
          isErrorProblem={isErrorProblem}
          problemSubmitResult={problemSubmitResult}
        />
      </TabsContent>

      <TabsContent value="solution" className="p-5">
        <SolutionInfoCard problem={problem} isErrorProblem={isErrorProblem} />
      </TabsContent>

      <TabsContent value="submission" className="p-5">
        <SubmissionInfoCard problem={problem} />
      </TabsContent>
    </Tabs>
  );
}
