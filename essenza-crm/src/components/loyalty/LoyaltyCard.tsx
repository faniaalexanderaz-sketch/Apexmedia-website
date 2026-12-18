"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Gift } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { LOYALTY_REWARDS, LOYALTY_SIZE } from "@/lib/enums";

/** Carta fedeltà: 12 caselle, il 7° e il 12° sono premi. Un tocco sulla prima casella vuota aggiunge un timbro. */
export function LoyaltyCard({
  stamps,
  onStamp,
  disabled,
  reward7Redeemed,
  compact = false,
}: {
  stamps: number;
  onStamp?: () => void;
  disabled?: boolean;
  reward7Redeemed?: boolean;
  compact?: boolean;
}) {
  const { tb } = useLang();
  const reduce = useReducedMotion();
  const prev = useRef(stamps);
  const justAdded = stamps > prev.current ? stamps : 0;
  useEffect(() => {
    prev.current = stamps;
  }, [stamps]);

  return (
    <div
      className={`grid grid-cols-6 ${compact ? "max-w-[340px] gap-1.5" : "max-w-[460px] gap-2"}`}
      role="group"
      aria-label={tb("loyalty.cardAria", { n: stamps, total: LOYALTY_SIZE })}
    >
      {Array.from({ length: LOYALTY_SIZE }, (_, i) => {
        const n = i + 1;
        const filled = n <= stamps;
        const reward = (LOYALTY_REWARDS as readonly number[]).includes(n);
        const isNext = n === stamps + 1;
        const clickable = !!onStamp && isNext && !disabled;
        const redeemed = n === 7 && reward7Redeemed;
        return (
          <motion.button
            key={n}
            type="button"
            disabled={!clickable}
            onClick={clickable ? onStamp : undefined}
            aria-label={reward ? tb("loyalty.rewardCell", { n }) : `${n}`}
            aria-pressed={filled}
            initial={false}
            animate={justAdded === n && !reduce ? { scale: [1.18, 0.94, 1] } : { scale: 1 }}
            transition={{ duration: 0.22, ease: [0.22, 0.61, 0.36, 1] }}
            className={[
              "relative flex aspect-square items-center justify-center rounded-md border text-[12px] transition-colors duration-150",
              filled
                ? reward
                  ? "border-brass bg-brass text-white"
                  : "border-pine bg-pine text-on-pine"
                : reward
                  ? "border-brass border-dashed bg-brass-soft text-brass-ink"
                  : "border-line-strong bg-surface text-it",
              clickable ? "cursor-pointer hover:border-pine-ink hover:bg-pine-soft" : "cursor-default",
              redeemed ? "opacity-60" : "",
            ].join(" ")}
          >
            {reward ? (
              <Gift size={compact ? 15 : 18} strokeWidth={1.5} aria-hidden="true" />
            ) : filled ? (
              <svg viewBox="0 0 20 20" className={compact ? "size-4" : "size-5"} aria-hidden="true">
                <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="10" r="2.6" fill="currentColor" />
              </svg>
            ) : (
              <span className="num">{n}</span>
            )}
            {clickable ? <span className="absolute inset-0 rounded-md ring-1 ring-pine-ink/40" aria-hidden="true" /> : null}
          </motion.button>
        );
      })}
    </div>
  );
}
