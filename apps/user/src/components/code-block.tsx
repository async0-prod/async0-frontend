"use client";

import { Fragment, useEffect, useState } from "react";
import type { JSX } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useTheme } from "next-themes";
import type { BundledLanguage } from "shiki/bundle/web";
import { codeToHast } from "shiki/bundle/web";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";

import { CopyTextButton } from "./copy-text-button";

export async function highlightToJSX(
  code: string,
  lang: BundledLanguage,
  theme: "github-light" | "github-dark" = "github-dark",
) {
  const hast = await codeToHast(code, { lang, theme });

  return toJsxRuntime(hast, {
    Fragment,
    jsx,
    jsxs,
  }) as JSX.Element;
}

export function CodeBlock({
  code,
  lang = "ts",
}: {
  code: string;
  lang?: BundledLanguage;
}) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "light" ? "github-light" : "github-dark";
  const [highlighted, setHighlighted] = useState<JSX.Element | null>(null);

  useEffect(() => {
    let cancelled = false;
    highlightToJSX(code, lang, theme).then((el) => {
      if (!cancelled) setHighlighted(el);
    });
    return () => {
      cancelled = true;
    };
  }, [code, lang, theme]);

  return (
    <div className="relative font-mono text-[13px] [&_pre]:!bg-transparent [&_pre]:p-4">
      <CopyTextButton
        text={code}
        className="text-muted-foreground hover:text-foreground absolute top-2 right-2 cursor-pointer"
      />
      {highlighted ?? (
        <pre className="text-muted-foreground p-4 whitespace-pre-wrap">
          {code}
        </pre>
      )}
    </div>
  );
}
