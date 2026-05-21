import { motion } from "framer-motion";
import type { PropsWithChildren, ReactNode } from "react";

export function Page({
  title,
  eyebrow,
  action,
  children,
}: PropsWithChildren<{ title: string; eyebrow: string; action?: ReactNode }>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto grid max-w-7xl gap-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2 mt-0">{eyebrow}</p>
          <h1 className="m-0 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        </div>
        {action}
      </div>
      {children}
    </motion.div>
  );
}
