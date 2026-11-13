import { WorkspaceSkeleton } from "./_components/workspace-skeleton";

export default function ProblemLoading() {
  return (
    <div data-ide className="flex min-h-0 flex-1 flex-col">
      <WorkspaceSkeleton />
    </div>
  );
}
