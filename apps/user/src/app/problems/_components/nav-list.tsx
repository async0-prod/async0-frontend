"use client";

import { ListCheck } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import { getAllLists } from "@/lib/list";
import { useEffect } from "react";

export function NavList({
  selectedListID,
  setSelectedListID,
}: {
  selectedListID: string | undefined;
  setSelectedListID: React.Dispatch<React.SetStateAction<string | undefined>>;
}) {
  const {
    data: lists,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["lists"],
    queryFn: async () => {
      return getAllLists();
    },
  });

  useEffect(() => {
    if (lists?.data?.length) {
      setSelectedListID((prev) => prev || lists.data[0]!.id);
    }
  }, [lists, setSelectedListID]);

  if (isPending) {
    return null;
  }

  if (isError) {
    return null;
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Lists</SidebarGroupLabel>
      <SidebarMenu>
        {lists.data.map((list) => (
          <SidebarMenuItem key={list.id} className="group/collapsible">
            <SidebarMenuButton
              tooltip={list.name}
              isActive={selectedListID === list.id}
              onClick={() => setSelectedListID(list.id)}
              className="cursor-pointer"
            >
              <ListCheck />
              <span>{list.name}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
