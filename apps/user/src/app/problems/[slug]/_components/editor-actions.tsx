"use client";

import { useId, useState, type ReactNode } from "react";
import {
  Check,
  Copy,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Settings2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type EditorSettings = {
  fontSize: number;
  /** Multiplier of font size. */
  lineHeight: number;
  tabSize: number;
  wordWrap: boolean;
  intellisense: boolean;
};

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  fontSize: 14,
  lineHeight: 1.6,
  tabSize: 2,
  wordWrap: true,
  intellisense: false,
};

const TOOLTIP_DELAY = 400;
const iconButton = "text-muted-foreground hover:text-foreground";

type EditorActionsProps = {
  fileName: string;
  isDirty: boolean;
  canStream: boolean;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  copied: boolean;
  onCopy: () => void;
  onReset: () => void;
  settings: EditorSettings;
  onSettingsChange: (patch: Partial<EditorSettings>) => void;
};

export default function EditorActions({
  fileName,
  isDirty,
  canStream,
  isStreaming,
  onToggleStreaming,
  copied,
  onCopy,
  onReset,
  settings,
  onSettingsChange,
}: EditorActionsProps) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b pr-2 pl-4">
      <div
        className="flex min-w-0 items-center gap-2 text-xs"
        title={
          isDirty ? "Saving…" : "Saved in this browser. ⌘/Ctrl + S also formats."
        }
      >
        <span className="truncate font-mono">{fileName}</span>
        <span
          aria-hidden
          className={cn(
            "bg-foreground/50 size-1.5 rounded-full transition-opacity duration-(--duration-fast)",
            isDirty ? "opacity-100" : "opacity-0",
          )}
        />
        <span className="sr-only" aria-live="polite">
          {isDirty ? "Unsaved changes" : "All changes saved"}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-0.5">
        {canStream && (
          <WithTooltip
            label={isStreaming ? "Stop streaming" : "Stream to spectators"}
          >
            <Button
              variant="ghost"
              size={isStreaming ? "sm" : "icon-sm"}
              onClick={onToggleStreaming}
              aria-pressed={isStreaming}
              aria-label={isStreaming ? "Stop streaming" : "Start streaming"}
              className={cn(!isStreaming && iconButton)}
            >
              {isStreaming ? (
                <>
                  <span className="bg-destructive size-1.5 rounded-full" />
                  <span className="text-xs">Live</span>
                </>
              ) : (
                <Radio />
              )}
            </Button>
          </WithTooltip>
        )}

        <WithTooltip label={copied ? "Copied" : "Copy code"}>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onCopy}
            aria-label="Copy code"
            className={iconButton}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </WithTooltip>

        <ResetButton onReset={onReset} />
        <SettingsButton settings={settings} onChange={onSettingsChange} />
      </div>
    </div>
  );
}

function WithTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip delayDuration={TOOLTIP_DELAY}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

function ResetButton({ onReset }: { onReset: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip delayDuration={TOOLTIP_DELAY}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reset to starter code"
              className={iconButton}
            >
              <RotateCcw />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Reset to starter code</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-64 space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium">Reset to starter code?</p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Your current code for this problem will be replaced.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
          >
            Reset
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SettingsButton({
  settings,
  onChange,
}: {
  settings: EditorSettings;
  onChange: (patch: Partial<EditorSettings>) => void;
}) {
  return (
    <Popover>
      <Tooltip delayDuration={TOOLTIP_DELAY}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Editor settings"
              className={iconButton}
            >
              <Settings2 />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Editor settings</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-64">
        <p className="mb-3 text-sm font-medium">Editor settings</p>
        <div className="space-y-3">
          <Stepper
            label="Font size"
            value={settings.fontSize}
            min={10}
            max={24}
            step={1}
            format={(v) => `${v}px`}
            onChange={(fontSize) => onChange({ fontSize })}
          />
          <Stepper
            label="Line height"
            value={settings.lineHeight}
            min={1.2}
            max={2.2}
            step={0.1}
            format={(v) => v.toFixed(1)}
            onChange={(lineHeight) => onChange({ lineHeight })}
          />
          <Stepper
            label="Tab size"
            value={settings.tabSize}
            min={1}
            max={8}
            step={1}
            format={(v) => `${v}`}
            onChange={(tabSize) => onChange({ tabSize })}
          />
          <Separator />
          <SwitchRow
            label="Word wrap"
            checked={settings.wordWrap}
            onChange={(wordWrap) => onChange({ wordWrap })}
          />
          <SwitchRow
            label="IntelliSense"
            hint="Suggestions and error squiggles"
            checked={settings.intellisense}
            onChange={(intellisense) => onChange({ intellisense })}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  // Round to avoid 1.2000000002 from float steps.
  const clamp = (v: number) =>
    Math.min(max, Math.max(min, Math.round(v * 10) / 10));

  return (
    <div className="flex items-center justify-between" role="group" aria-labelledby={id}>
      <span id={id} className="text-sm">
        {label}
      </span>
      <div className="flex items-center">
        <Button
          variant="outline"
          size="icon-sm"
          className="rounded-r-none"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <Minus className="size-3" />
        </Button>
        <output
          aria-live="polite"
          className="border-input flex h-8 w-12 items-center justify-center border-y text-xs tabular-nums"
        >
          {format(value)}
        </output>
        <Button
          variant="outline"
          size="icon-sm"
          className="rounded-l-none"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <Plus className="size-3" />
        </Button>
      </div>
    </div>
  );
}

function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id} className="flex flex-col items-start gap-0.5 font-normal">
        <span className="text-sm">{label}</span>
        {hint && <span className="text-muted-foreground text-xs">{hint}</span>}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
