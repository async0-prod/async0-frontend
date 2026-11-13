"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Editor, type Monaco } from "@monaco-editor/react";
import type { editor, IDisposable } from "monaco-editor";
import { useTheme } from "next-themes";
import { env } from "next-runtime-env";
import { toast } from "sonner";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { useDebounceCallback, useLocalStorage } from "usehooks-ts";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { firaCode } from "@/app/fonts";
import { Publisher } from "@/app/ws/publisher";
import { defineAsync0Themes, EDITOR_THEMES } from "@/lib/monaco-themes";
import type { CodeRunResult, CodeSubmitResult, Problem } from "@/lib/types";
import { unescapeCode } from "@/lib/utils";
import EditorActions, {
  DEFAULT_EDITOR_SETTINGS,
  type EditorSettings,
} from "./editor-actions";
import EditorButtons from "./editor-buttons";
import EditorConsole, { type ConsoleMode } from "./editor-console";
import { EditorSkeleton } from "./workspace-skeleton";

const codeStorageKey = (problemName: string) => `${problemName}-code`;
const SETTINGS_KEY = "async0:editor-settings";
const AUTOSAVE_DELAY_MS = 600;

function readSavedCode(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

type Stream = {
  publisher: Publisher;
  disposables: IDisposable[];
  scrollTimer?: ReturnType<typeof setTimeout>;
};

type CodeEditorProps = {
  problem: Problem;
  canStream: boolean;
  publisherId?: string;
  handleRun: (code: string) => void;
  handleSubmit: (code: string) => void;
  clearConsole: () => void;
  problemRunResult: CodeRunResult | null;
  problemSubmitResult: CodeSubmitResult | null;
  isRunPending: boolean;
  isSubmitPending: boolean;
  consoleMode: ConsoleMode;
  consolePanelRef: RefObject<ImperativePanelHandle | null>;
  isConsoleOpen: boolean;
  onConsoleOpenChange: (open: boolean) => void;
  toggleConsole: () => void;
};

export default function CodeEditor({
  problem,
  canStream,
  publisherId,
  handleRun,
  handleSubmit,
  clearConsole,
  problemRunResult,
  problemSubmitResult,
  isRunPending,
  isSubmitPending,
  consoleMode,
  consolePanelRef,
  isConsoleOpen,
  onConsoleOpenChange,
  toggleConsole,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const monacoRef = useRef<Monaco | null>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  // ---- Code + autosave -----------------------------------------------------
  const storageKey = codeStorageKey(problem.name);
  const starterCode = String(unescapeCode(problem.starter_code) ?? "");
  const [value, setValue] = useState(
    () => readSavedCode(storageKey) ?? starterCode,
  );
  const [savedValue, setSavedValue] = useState(value);
  const isDirty = value !== savedValue;

  const persist = useCallback(
    (code: string) => {
      try {
        window.localStorage.setItem(storageKey, code);
        setSavedValue(code);
      } catch {
        // Storage full or blocked: leave the "unsaved" indicator on.
      }
    },
    [storageKey],
  );
  const debouncedPersist = useDebounceCallback(persist, AUTOSAVE_DELAY_MS);

  function handleChange(next: string | undefined) {
    const code = next ?? "";
    setValue(code);
    debouncedPersist(code);
  }

  function resetCode() {
    debouncedPersist.cancel();
    setValue(starterCode);
    setSavedValue(starterCode);
    window.localStorage.removeItem(storageKey);
  }

  const [copied, setCopied] = useState(false);
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  // ---- Settings (persisted per browser) ------------------------------------
  const [storedSettings, setStoredSettings] = useLocalStorage<
    Partial<EditorSettings>
  >(SETTINGS_KEY, DEFAULT_EDITOR_SETTINGS);
  const settings: EditorSettings = {
    ...DEFAULT_EDITOR_SETTINGS,
    ...storedSettings,
  };
  const { fontSize, lineHeight, tabSize, wordWrap, intellisense } = settings;

  const options = useMemo<editor.IStandaloneEditorConstructionOptions>(
    () => ({
      automaticLayout: true, // follow the resizable panels
      fontFamily: firaCode.style.fontFamily,
      fontLigatures: true,
      fontSize,
      lineHeight, // < 8 is treated by Monaco as a multiplier of fontSize
      tabSize,
      insertSpaces: true,
      detectIndentation: false,
      wordWrap: wordWrap ? "on" : "off",
      // IntelliSense
      quickSuggestions: intellisense,
      suggestOnTriggerCharacters: intellisense,
      hover: { enabled: intellisense },
      parameterHints: { enabled: intellisense },
      wordBasedSuggestions: intellisense ? "currentDocument" : "off",
      inlineSuggest: { enabled: intellisense },
      tabCompletion: intellisense ? "on" : "off",
      suggest: { showFunctions: false },
      // Calm, focused chrome
      minimap: { enabled: false },
      stickyScroll: { enabled: false },
      bracketPairColorization: { enabled: false },
      guides: { indentation: true, bracketPairs: false },
      renderLineHighlight: "line",
      renderLineHighlightOnlyWhenFocus: true,
      overviewRulerBorder: false,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      lineNumbersMinChars: 3,
      padding: { top: 16, bottom: 16 },
      scrollBeyondLastLine: false,
      // High-frequency interactions get no animation.
      cursorBlinking: "smooth",
      cursorSmoothCaretAnimation: "off",
      smoothScrolling: false,
      formatOnPaste: true,
      fixedOverflowWidgets: true,
      copyWithSyntaxHighlighting: false,
      scrollbar: {
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10,
        alwaysConsumeMouseWheel: false,
        useShadows: false,
      },
      ariaLabel: `Code editor for ${problem.name}`,
    }),
    [fontSize, lineHeight, tabSize, wordWrap, intellisense, problem.name],
  );

  // Diagnostics (red squiggles) follow the IntelliSense toggle.
  useEffect(() => {
    if (monacoRef.current) applyDiagnostics(monacoRef.current, intellisense);
  }, [intellisense]);

  // ---- Keyboard shortcuts --------------------------------------------------
  // Monaco commands are registered once, so they read the latest handlers here.
  const actionsRef = useRef({ run: handleRun, submit: handleSubmit, save: persist });
  useEffect(() => {
    actionsRef.current = { run: handleRun, submit: handleSubmit, save: persist };
  });

  // Same shortcuts when focus is outside the editor (e.g. after clicking a tab).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.key !== "Enter" || !(e.metaKey || e.ctrlKey))
        return;
      const ed = editorRef.current;
      if (!ed || ed.hasTextFocus()) return; // Monaco handles its own
      e.preventDefault();
      const code = ed.getValue();
      if (e.shiftKey) actionsRef.current.submit(code);
      else actionsRef.current.run(code);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleBeforeMount(monaco: Monaco) {
    monacoRef.current = monaco;
    defineAsync0Themes(monaco);
    applyDiagnostics(monaco, intellisense);
  }

  function handleMount(ed: editor.IStandaloneCodeEditor, monaco: Monaco) {
    editorRef.current = ed;
    // Don't pop the on-screen keyboard on touch devices.
    if (window.matchMedia("(pointer: fine)").matches) ed.focus();

    const { KeyMod, KeyCode } = monaco;
    ed.addCommand(KeyMod.CtrlCmd | KeyCode.Enter, () =>
      actionsRef.current.run(ed.getValue()),
    );
    ed.addCommand(KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Enter, () =>
      actionsRef.current.submit(ed.getValue()),
    );
    ed.addCommand(KeyMod.CtrlCmd | KeyCode.KeyS, () => {
      const format = ed.getAction("editor.action.formatDocument");
      const save = () => actionsRef.current.save(ed.getValue());
      if (format) void format.run().then(save);
      else save();
    });

    // Monaco measures glyphs on mount; re-measure once Fira Code has loaded.
    void document.fonts?.ready.then(() => monaco.editor.remeasureFonts());
  }

  // ---- Live streaming (admins) ---------------------------------------------
  // Held in state (not a ref) so the unmount cleanup can read it safely.
  const [stream] = useState<{ current: Stream | null }>(() => ({
    current: null,
  }));
  const [isStreaming, setIsStreaming] = useState(false);

  const stopStreaming = useCallback(() => {
    const s = stream.current;
    if (!s) return;
    s.disposables.forEach((d) => d.dispose());
    clearTimeout(s.scrollTimer);
    s.publisher.disconnect();
    stream.current = null;
    setIsStreaming(false);
  }, [stream]);

  useEffect(() => stopStreaming, [stopStreaming]);

  function startStreaming() {
    const ed = editorRef.current;
    const model = ed?.getModel();
    if (!ed || !model || !publisherId) return;

    const publisher = Publisher.getInstance(
      env("NEXT_PUBLIC_WS_URL")!,
      publisherId,
    );
    const s: Stream = { publisher, disposables: [] };

    s.disposables.push(
      model.onDidChangeContent((e) => {
        publisher.publish({
          type: "editor-content-change",
          timestamp: Date.now(),
          fullContent: model.getValue(),
          changes: e.changes.map((change) => ({
            range: {
              startLineNumber: change.range.startLineNumber,
              startColumn: change.range.startColumn,
              endLineNumber: change.range.endLineNumber,
              endColumn: change.range.endColumn,
            },
            text: change.text,
            rangeLength: change.rangeLength,
          })),
        });
      }),
      ed.onDidChangeCursorSelection((e) => {
        publisher.publish({
          type: "cursor-change",
          timestamp: Date.now(),
          fullContent: model.getValue(),
          changes: e.selection
            ? [
              {
                startLineNumber: e.selection.startLineNumber,
                startColumn: e.selection.startColumn,
                endLineNumber: e.selection.endLineNumber,
                endColumn: e.selection.endColumn,
              },
            ]
            : [],
        });
      }),
      ed.onDidScrollChange((e) => {
        clearTimeout(s.scrollTimer);
        s.scrollTimer = setTimeout(() => {
          publisher.publish({
            type: "scroll-change",
            timestamp: Date.now(),
            fullContent: model.getValue(),
            changes: { scrollTop: e.scrollTop, scrollLeft: e.scrollLeft },
          });
        }, 32);
      }),
    );

    stream.current = s;
    setIsStreaming(true);
  }

  // ---- Layout --------------------------------------------------------------
  return (
    <div className="bg-card flex h-full min-h-0 flex-col overflow-hidden rounded-xl border">
      <EditorActions
        fileName="solution.js"
        isDirty={isDirty}
        canStream={canStream}
        isStreaming={isStreaming}
        onToggleStreaming={isStreaming ? stopStreaming : startStreaming}
        copied={copied}
        onCopy={copyCode}
        onReset={resetCode}
        settings={settings}
        onSettingsChange={(patch) => setStoredSettings({ ...settings, ...patch })}
      />

      <ResizablePanelGroup direction="vertical" className="min-h-0 flex-1">
        <ResizablePanel id="code" order={1} defaultSize={100} minSize={30}>
          <Editor
            height="100%"
            value={value}
            defaultLanguage="javascript"
            theme={
              resolvedTheme === "light"
                ? EDITOR_THEMES.light
                : EDITOR_THEMES.dark
            }
            beforeMount={handleBeforeMount}
            onMount={handleMount}
            onChange={handleChange}
            loading={<EditorSkeleton />}
            options={options}
          />
        </ResizablePanel>

        <ResizableHandle className="data-[resize-handle-state=drag]:bg-ring data-[resize-handle-state=hover]:bg-ring/60 transition-colors" />

        <ResizablePanel
          id="console"
          order={2}
          ref={consolePanelRef}
          collapsible
          collapsedSize={0}
          defaultSize={0}
          minSize={20}
          onCollapse={() => onConsoleOpenChange(false)}
          onExpand={() => onConsoleOpenChange(true)}
        >
          <EditorConsole
            consoleMode={consoleMode}
            clearConsole={clearConsole}
            problemRunResult={problemRunResult}
            problemSubmitResult={problemSubmitResult}
            isRunPending={isRunPending}
            isSubmitPending={isSubmitPending}
          />
        </ResizablePanel>
      </ResizablePanelGroup>

      <EditorButtons
        isConsoleOpen={isConsoleOpen}
        toggleConsole={toggleConsole}
        onRun={() => handleRun(editorRef.current?.getValue() ?? value)}
        onSubmit={() => handleSubmit(editorRef.current?.getValue() ?? value)}
        isRunPending={isRunPending}
        isSubmitPending={isSubmitPending}
      />
    </div>
  );
}

function applyDiagnostics(monaco: Monaco, enabled: boolean) {
  const diagnostics = {
    noSemanticValidation: !enabled,
    noSyntaxValidation: !enabled,
  };
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions(
    diagnostics,
  );
  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions(
    diagnostics,
  );
}
