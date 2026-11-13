import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { PublicEnvScript } from "next-runtime-env";
import { ephesis, firaCode, urbanist } from "./fonts";

export const metadata: Metadata = {
  title: "async0 - JavaScript Algorithms & Data Structures",
  description: "Solve algorithm challenges in JavaScript.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${urbanist.variable} ${ephesis.variable} ${firaCode.variable}`}
    >
      <head>
        <meta name="view-transition" content="same-origin" />
        <PublicEnvScript />
      </head>
      <body className="selection:bg-foreground selection:text-background font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
