import { Suspense } from "react";

import ProblemUI from "./_components/problem-ui";
import { ProblemsPageSkeleton } from "./_components/problems-skeleton";

export const dynamic = "force-dynamic";

export default async function ProblemPage() {
  return (
    <Suspense fallback={<ProblemsPageSkeleton />}>
      <ProblemUI />
    </Suspense>
  );
}
