"use client";

import { BookOpen, ChevronRight } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import { getSidebarTopicsByListID } from "@/lib/topic";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import Link from "next/link";

export function NavTopic({
  selectedListID,
}: {
  selectedListID: string | undefined;
}) {
  const {
    data: topics,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["topics", selectedListID],
    queryFn: async () => {
      return getSidebarTopicsByListID(selectedListID!);
    },
    enabled: !!selectedListID,
  });

  if (isPending) {
    return null;
  }

  if (isError) {
    return null;
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Topics</SidebarGroupLabel>
      <SidebarMenu>
        {topics.data.map((topic) => (
          <Collapsible key={topic.name} asChild className="group/collapsible">
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  tooltip={topic.name}
                  className="cursor-pointer"
                >
                  <BookOpen />
                  <span>{topic.name}</span>
                  <ChevronRight className="ease-out-quart ml-auto transition-transform duration-(--duration-fast) group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub className="border-none">
                  {topic.problems.map((problem) => (
                    <SidebarMenuSubItem key={problem.name}>
                      <SidebarMenuSubButton
                        asChild
                        className="text-muted-foreground hover:text-sidebar-foreground"
                      >
                        <Link href={`/problems/${problem.slug}`}>
                          <span>{problem.name}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
