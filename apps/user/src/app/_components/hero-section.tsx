"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { blurSlide, duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TEXTS = [
  "Solve problems in",
  "But why in",
  "It's fine in",
  "Fine, we'll do in",
  "It's a pain in",
];
const WORD = "Javascript.";
const CYCLE_MS = 2400;

export default function HeroSection() {
  const [textIndex, setTextIndex] = useState(0);
  const [hoverIndex, setHoverIndex] = useState(-1);
  useEffect(() => {
    let id: ReturnType<typeof setInterval> | undefined;
    const stop = () => clearInterval(id);
    const start = () => {
      stop();
      id = setInterval(
        () => setTextIndex((i) => (i + 1) % TEXTS.length),
        CYCLE_MS,
      );
    };
    const onVisibilityChange = () => (document.hidden ? stop() : start());

    start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <section className="flex flex-1 flex-col items-center justify-center text-center">
      <h1 className="sr-only">Solve problems in JavaScript.</h1>

      <div aria-hidden className="ml-4 flex flex-col items-center">
        <div className="text-3xl font-thin text-balance sm:text-[2.5rem]">
          <AnimatePresence mode="wait">
            <motion.p
              key={textIndex}
              variants={blurSlide}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3, ease: ease.outQuart }}
              className="tracking-wide select-none"
            >
              {TEXTS[textIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.div
          variants={blurSlide}
          initial="initial"
          animate="animate"
          transition={{ duration: duration.slow, ease: ease.outQuart, delay: 0.08 }}
          className="font-display -mt-8 flex text-[5rem] font-thin tracking-wide select-none lg:-mt-14 lg:text-[10rem]"
          onPointerLeave={() => setHoverIndex(-1)}
        >
          {WORD.split("").map((letter, index) => (
            <span
              key={index}
              // Mouse only: on touch, "hover" fires on tap and would stick.
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHoverIndex(index);
              }}
              className={cn(
                "relative inline-block transition-colors duration-300 ease-out",
                index <= hoverIndex && "text-almond-darker",
              )}
            >
              {letter}
            </span>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.slow, ease: ease.outQuart, delay: 0.16 }}
        className="-mt-2 ml-4 flex gap-3 lg:-mt-4"
      >
        <Button asChild size="lg" className="group">
          <Link href="/problems" prefetch>
            <span aria-hidden className="relative size-4 overflow-hidden">
              <ArrowRight className="ease-out-quart absolute inset-0 transition-transform duration-(--duration-base) group-hover:translate-x-full" />
              <ArrowRight className="ease-out-quart absolute inset-0 -translate-x-full transition-transform duration-(--duration-base) group-hover:translate-x-0" />
            </span>
            <span className="tracking-wide">Problems</span>
          </Link>
        </Button>
      </motion.div>
    </section>
  );
}
