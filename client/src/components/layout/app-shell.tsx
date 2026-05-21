import * as Avatar from "@radix-ui/react-avatar";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BookMarked,
  BrainCircuit,
  GraduationCap,
  Menu,
  MessageSquareText,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useState, type PropsWithChildren } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { initials } from "@/lib/utils";
import { useAuth } from "@/store/auth";
import { Button } from "../ui/button";

const links = [
  { to: "/", label: "Dashboard", icon: GraduationCap },
  { to: "/tutor", label: "AI Tutor", icon: MessageSquareText },
  { to: "/paths", label: "Learning Paths", icon: BrainCircuit },
  { to: "/studio", label: "Content Studio", icon: Sparkles },
  { to: "/quizzes", label: "Assessments", icon: BookMarked },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/search", label: "Search", icon: Search },
];

function Navigation({ close }: { close?: () => void }) {
  return (
    <nav className="grid gap-1">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={close}
          className={({ isActive }) =>
            `flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition ${
              isActive ? "bg-white/14 text-white" : "text-white/58 hover:bg-white/[0.08] hover:text-white"
            }`
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const user = useAuth((state) => state.user)!;
  const setUser = useAuth((state) => state.setUser);
  const navigate = useNavigate();

  async function logout() {
    await api.post("/auth/logout");
    setUser(undefined);
    navigate("/auth");
  }

  return (
    <Tooltip.Provider delayDuration={120}>
      <div className="min-h-screen bg-background bg-mesh">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-white/10 bg-black/20 p-4 backdrop-blur-xl lg:block">
          <div className="mb-8 flex items-center gap-3 px-2 pt-2">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-slate-950">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="m-0 text-xl font-bold">LearnForge</p>
              <p className="m-0 text-sm text-white/45">AI learning assistant</p>
            </div>
          </div>
          <Navigation />
        </aside>

        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-white/10 bg-background/75 px-4 backdrop-blur-xl lg:ml-72 lg:px-8">
          <div className="flex items-center gap-3">
            <Button className="lg:hidden" size="icon" variant="ghost" aria-label="Open navigation" onClick={() => setOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <p className="eyebrow m-0">Personal learning room</p>
              <p className="m-0 text-sm text-white/48">Focus, practice, refine.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-sm text-gold sm:inline">
              {user.streak} day streak
            </span>
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button
                  onClick={logout}
                  className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-mint"
                  aria-label="Log out"
                >
                  <Avatar.Root className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10">
                    <Avatar.Fallback>{initials(user.name)}</Avatar.Fallback>
                  </Avatar.Root>
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="rounded-md bg-white px-2 py-1 text-xs text-slate-950" sideOffset={8}>
                  Log out
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </div>
        </header>

        <main className="px-4 py-6 lg:ml-72 lg:px-8">{children}</main>

        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-30 bg-black/60 p-3 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.aside
                initial={{ x: -28 }}
                animate={{ x: 0 }}
                exit={{ x: -28 }}
                className="glass h-full w-[min(20rem,100%)] rounded-lg p-4"
              >
                <div className="mb-6 flex items-center justify-between">
                  <strong className="text-lg">LearnForge</strong>
                  <Button size="icon" variant="ghost" aria-label="Close navigation" onClick={() => setOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <Navigation close={() => setOpen(false)} />
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Tooltip.Provider>
  );
}
