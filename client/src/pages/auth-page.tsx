import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import axios from "axios";
import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";
import type { User } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuthPage() {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const user = useAuth((state) => state.user);
  const setUser = useAuth((state) => state.setUser);

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await api.post<{ user: User }>(`/auth/${register ? "register" : "login"}`, {
        name: data.get("name"),
        email: data.get("email"),
        password: data.get("password"),
      });
      setUser(response.data.user);
    } catch (requestError) {
      if (axios.isAxiosError<{ message?: string }>(requestError)) {
        setError(
          requestError.response?.data.message ??
            "The API request was blocked or unreachable. Check the API server and allowed client origin.",
        );
      } else {
        setError("That sign-in did not work. Check the fields and try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen overflow-hidden bg-background bg-mesh lg:grid-cols-[1.15fr_0.85fr]">
      <section className="flex min-h-[46vh] flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center gap-3 text-xl font-bold">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-slate-950">
            <Sparkles className="h-5 w-5" />
          </span>
          LearnForge
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
          <p className="eyebrow">AI-powered learning assistant</p>
          <h1 className="my-4 text-5xl font-bold leading-tight text-white sm:text-7xl">LearnForge</h1>
          <p className="m-0 max-w-2xl text-lg leading-8 text-white/62">
            Build a path, ask better questions, practice what matters, and watch mastery become visible.
          </p>
        </motion.div>
        <div className="grid gap-3 text-sm text-white/58 sm:grid-cols-3">
          <span>Persistent tutor sessions</span>
          <span>Adaptive quizzes</span>
          <span>Mastery insights</span>
        </div>
      </section>
      <section className="flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <p className="eyebrow">{register ? "Create account" : "Welcome back"}</p>
          <h2 className="mb-6 mt-2 text-2xl font-semibold">{register ? "Start your forge" : "Enter your workspace"}</h2>
          <form className="grid gap-3" onSubmit={submit}>
            {register && <Input name="name" placeholder="Name" autoComplete="name" required />}
            <Input name="email" type="email" placeholder="Email" autoComplete="email" required />
            <Input name="password" type="password" placeholder="Password, 8+ characters" autoComplete={register ? "new-password" : "current-password"} required minLength={8} />
            {error && <p className="m-0 rounded-lg border border-coral/25 bg-coral/10 p-3 text-sm text-coral">{error}</p>}
            <Button disabled={pending} type="submit">
              {register ? "Create account" : "Sign in"} <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <button className="mt-4 text-sm text-white/58 hover:text-white" onClick={() => setRegister((value) => !value)}>
            {register ? "Already learning here? Sign in" : "Need an account? Create one"}
          </button>
        </Card>
      </section>
    </main>
  );
}
