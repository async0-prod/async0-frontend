"use client";

import { LogIn, LogOut } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { env } from "next-runtime-env";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getClientSideSession } from "@/lib/auth";

function initials(name?: string) {
  return (
    name
      ?.split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

export default function UserAuth() {
  const {
    data: session,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["session"],
    queryFn: getClientSideSession,
    retry: false,
  });

  const backend = env("NEXT_PUBLIC_BACKEND_URL");

  if (isLoading) {
    return <Skeleton className="size-8 rounded-full" aria-label="Loading account" />;
  }

  if (!session || isError) {
    return (
      <Button asChild size="sm">
        <a href={`${backend}/auth/google/login`}>
          <LogIn />
          Sign in
        </a>
      </Button>
    );
  }

  const user = session.data;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="focus-visible:ring-ring/50 cursor-pointer rounded-full outline-none focus-visible:ring-[3px]"
        >
          <Avatar className="size-8">
            <AvatarImage src={user.image} alt="" />
            <AvatarFallback className="bg-muted text-xs font-medium">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="text-muted-foreground block truncate text-xs">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <a href={`${backend}/auth/google/logout`}>
            <LogOut />
            Log out
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
