import Link from "next/link";

import BreadCrumbs from "@/components/breadcrumbs";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import ToggleTheme from "../_components/toggle-theme";
import UserAuth from "../_components/user-auth";
import { AppSidebar } from "./_components/app-sidebar";

export default async function ProblemLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset className="relative flex flex-col gap-2 md:peer-data-[variant=inset]:shadow-none md:has-[[data-ide]]:h-[calc(100svh-1rem)] md:has-[[data-ide]]:overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-3 px-4 lg:px-6">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1 lg:hidden" />
          <Link href="/" className="shrink-0 text-lg font-bold">
            async0
          </Link>
          <Separator
            orientation="vertical"
            className="data-[orientation=vertical]:h-4"
          />
          <BreadCrumbs />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <ToggleTheme />
            <UserAuth />
          </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
