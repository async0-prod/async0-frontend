"use client";

import { useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { env } from "next-runtime-env";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { AlertCircle, BookOpen, Code2, Laptop } from "lucide-react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getProblemDetailsBySlug } from "@/lib/problem";
import { runCode, submitCode } from "@/lib/submission";
import { getClientSideSession } from "@/lib/auth";
import { CodeRunResult, CodeSubmitResult, UserRole } from "@/lib/types";
import { useLayoutMode } from "@/hooks/use-layout-mode";
import ProblemDisplay from "./problem-display";
import CodeEditor from "./code-editor";
import type { ConsoleMode } from "./editor-console";
import { EditorSkeleton, WorkspaceSkeleton } from "./workspace-skeleton";

const RUN_ENABLED = false;

export default function Problem({ slug }: { slug: string }) {
  const mode = useLayoutMode();
  const queryClient = useQueryClient();

  const {
    data: problem,
    isLoading: isLoadingProblem,
    isError: isErrorProblem,
  } = useQuery({
    queryKey: ["problem", slug],
    queryFn: () => getProblemDetailsBySlug(slug),
    retry: 1,
  });

  const { data: session } = useQuery({
    queryKey: ["session"],
    queryFn: () => getClientSideSession(),
    retry: false,
  });

  const [problemRunResult, setProblemRunResult] =
    useState<CodeRunResult | null>(null);
  const [problemSubmitResult, setProblemSubmitResult] =
    useState<CodeSubmitResult | null>(null);
  const [consoleMode, setConsoleMode] = useState<ConsoleMode>(null);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const consolePanelRef = useRef<ImperativePanelHandle>(null);

  const { mutate: submit, isPending: isSubmitPending } = useMutation({
    mutationFn: async (code: string) => {
      if (!problem) return;
      return await submitCode(code, problem.data.id);
    },
    onSuccess: (data) => {
      if (!data) {
        toast.error("Couldn't submit your code. Please try again.");
        return;
      }
      setProblemSubmitResult(data);
      queryClient.invalidateQueries({
        queryKey: ["submissions", problem?.data.id],
      });
      queryClient.invalidateQueries({ queryKey: ["problem", slug] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: () => {
      setConsoleMode(null);
      toast.error("Couldn't submit your code. Please try again.");
    },
    retry: false,
  });

  const { mutate: run, isPending: isRunPending } = useMutation({
    mutationFn: async (code: string) => {
      if (!problem) return;
      return await runCode(code);
    },
    onSuccess: (data) => {
      if (data) setProblemRunResult(data);
      else toast.error("Couldn't run your code. Please try again.");
    },
    onError: () => {
      setConsoleMode(null);
      toast.error("Couldn't run your code. Please try again.");
    },
    retry: false,
  });

  const isBusy = isRunPending || isSubmitPending;

  /** Shows a sign-in prompt (with a direct action) when logged out. */
  function requireSession(action: "run" | "submit") {
    if (session) return true;
    toast.error(`Sign in to ${action} your code`, {
      action: {
        label: "Sign in",
        onClick: () => {
          window.location.href = `${env("NEXT_PUBLIC_BACKEND_URL")}/auth/google/login`;
        },
      },
    });
    return false;
  }

  function openConsole() {
    consolePanelRef.current?.expand(35);
  }

  function handleRun(code: string) {
    if (isBusy || !requireSession("run")) return;
    if (!RUN_ENABLED) {
      toast.info("Running code is temporarily unavailable. Submit still works.");
      return;
    }
    if (!problem) return;

    clearConsole();
    setConsoleMode("run");
    openConsole();
    run(code);
  }

  function handleSubmit(code: string) {
    if (isBusy || !requireSession("submit")) return;
    if (!problem) {
      toast.error("This problem hasn't loaded yet.");
      return;
    }

    clearConsole();
    setConsoleMode("submit");
    openConsole();
    submit(code);
  }

  function clearConsole() {
    setProblemRunResult(null);
    setProblemSubmitResult(null);
    setConsoleMode(null);
  }

  function toggleConsole() {
    const panel = consolePanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) panel.expand(35);
    else panel.collapse();
  }

  if (mode === null) return <WorkspaceSkeleton />;

  const display = (
    <ProblemDisplay
      problem={problem?.data}
      isLoadingProblem={isLoadingProblem}
      isErrorProblem={isErrorProblem}
      problemSubmitResult={problemSubmitResult}
    />
  );

  // Phones: read-only problem, no editor.
  if (mode === "phone") {
    return (
      <div className="flex flex-col gap-3 px-4 pb-10">
        <p className="bg-card text-muted-foreground flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs leading-relaxed">
          <Laptop className="mt-px size-4 shrink-0" aria-hidden />
          Open this problem on a tablet or computer to write and submit your
          solution.
        </p>
        <div className="bg-card overflow-hidden rounded-xl border">
          {display}
        </div>
      </div>
    );
  }

  const editor = problem?.data ? (
    <CodeEditor
      problem={problem.data}
      canStream={session?.data.role === UserRole.ADMIN}
      publisherId={session?.data.id}
      handleRun={handleRun}
      handleSubmit={handleSubmit}
      clearConsole={clearConsole}
      problemRunResult={problemRunResult}
      problemSubmitResult={problemSubmitResult}
      isRunPending={isRunPending}
      isSubmitPending={isSubmitPending}
      consoleMode={consoleMode}
      consolePanelRef={consolePanelRef}
      isConsoleOpen={isConsoleOpen}
      onConsoleOpenChange={setIsConsoleOpen}
      toggleConsole={toggleConsole}
    />
  ) : (
    <Panel>
      {isErrorProblem ? (
        <div className="text-muted-foreground flex h-full items-center justify-center gap-2 text-sm">
          <AlertCircle className="size-4" aria-hidden />
          The editor is unavailable because this problem failed to load.
        </div>
      ) : (
        <EditorSkeleton />
      )}
    </Panel>
  );

  // Tablets: Problem / Code tabs. Both stay mounted so code and scroll
  // position survive switching.
  if (mode === "tablet") {
    return (
      <Tabs
        defaultValue="problem"
        className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4"
      >
        <TabsList className="h-10 w-full">
          <TabsTrigger value="problem">
            <BookOpen aria-hidden />
            Problem
          </TabsTrigger>
          <TabsTrigger value="code">
            <Code2 aria-hidden />
            Code
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="problem"
          forceMount
          className="min-h-0 data-[state=inactive]:hidden"
        >
          <Panel scroll>{display}</Panel>
        </TabsContent>
        <TabsContent
          value="code"
          forceMount
          className="min-h-0 data-[state=inactive]:hidden"
        >
          {editor}
        </TabsContent>
      </Tabs>
    );
  }

  // Desktop: side-by-side, resizable, layout remembered per browser.
  return (
    <div className="flex min-h-0 flex-1 px-4 pb-4 lg:px-6">
      <ResizablePanelGroup direction="horizontal" autoSaveId="async0:ide">
        <ResizablePanel id="problem" order={1} defaultSize={42} minSize={28}>
          <Panel scroll>{display}</Panel>
        </ResizablePanel>
        <ResizableHandle className="data-[resize-handle-state=drag]:bg-ring data-[resize-handle-state=hover]:bg-ring/60 mx-1 w-1 rounded-full bg-transparent transition-colors" />
        <ResizablePanel id="editor" order={2} defaultSize={58} minSize={35}>
          {editor}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function Panel({
  children,
  scroll = false,
}: {
  children: ReactNode;
  scroll?: boolean;
}) {
  return (
    <section
      className={`bg-card h-full overflow-x-hidden rounded-xl border ${scroll ? "overflow-y-auto overscroll-contain" : "overflow-y-hidden"}`}
    >
      {children}
    </section>
  );
}
