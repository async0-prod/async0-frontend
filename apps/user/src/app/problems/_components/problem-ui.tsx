"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";

import { getAllLists } from "@/lib/list";
import { duration, ease } from "@/lib/motion";
import ListCards from "./list-cards";
import ProblemsTable from "./problems-table";
import { ProblemsPageSkeleton } from "./problems-skeleton";

export default function ProblemUI() {
  const [selectedList, setSelectedList] = useState(0);

  const {
    data: lists,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["lists"],
    queryFn: getAllLists,
  });

  if (isLoading) return <ProblemsPageSkeleton />;

  if (isError || !lists) {
    return (
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
        <AlertTriangle className="text-destructive size-6" aria-hidden />
        <p className="text-foreground font-medium">Couldn&apos;t load problem lists</p>
        <p className="text-sm">Please refresh the page or try again later.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease: ease.outQuart }}
      className="flex flex-1 flex-col gap-8 px-4 pb-12 lg:px-6"
    >
      <h1 className="sr-only">Problems</h1>

      <ListCards
        lists={lists}
        selectedList={selectedList}
        setSelectedList={setSelectedList}
      />

      {lists.data.length > 0 && (
        <ProblemsTable selectedListID={lists.data[selectedList]?.id} />
      )}
    </motion.div>
  );
}
