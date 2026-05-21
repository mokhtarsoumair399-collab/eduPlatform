import { useQuery } from "@tanstack/react-query";
import { Activity, BookOpen, Flame, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import type { Overview } from "@/types/api";

const icons = [BookOpen, Target, Flame];

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["overview"],
    queryFn: async () => (await api.get<Overview>("/progress/overview")).data,
  });
  const stats = data
    ? [
        { label: "Learning paths", value: data.stats.courses, note: "built for your goals" },
        { label: "Mastery", value: `${data.stats.mastery}%`, note: "across practiced topics" },
        { label: "Assessments", value: data.stats.quizzes, note: "feedback loops completed" },
      ]
    : [];
  const statSlots: ({ label: string; value: string | number; note: string } | null)[] = isLoading
    ? [null, null, null]
    : stats;

  return (
    <Page
      eyebrow="Dashboard"
      title={data?.greeting ?? "Welcome back"}
      action={
        <Link className="inline-flex h-11 items-center justify-center rounded-lg bg-mint px-4 font-semibold text-slate-950 transition hover:bg-mint/90" to="/tutor">
          Ask tutor
        </Link>
      }
    >
      <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="grid gap-4 sm:grid-cols-3">
          {statSlots.map((stat, index) => {
            const Icon = icons[index];
            return (
              <Card key={index} className="min-h-40">
                {stat ? (
                  <>
                    <Icon className="mb-8 h-5 w-5 text-mint" />
                    <p className="m-0 text-3xl font-bold">{stat.value}</p>
                    <p className="mb-1 mt-2 text-sm text-white/75">{stat.label}</p>
                    <p className="m-0 text-sm text-white/42">{stat.note}</p>
                  </>
                ) : (
                  <div className="h-full animate-pulse rounded-md bg-white/[0.06]" />
                )}
              </Card>
            );
          })}
        </div>
        <Card className="grid content-between gap-5 overflow-hidden bg-gradient-to-br from-gold/14 via-panel to-coral/10">
          <div>
            <div className="flex items-center justify-between">
              <p className="eyebrow m-0">Daily lift</p>
              <Badge>{data?.streak ?? 1} day streak</Badge>
            </div>
            <h2 className="mb-3 mt-5 text-2xl font-semibold">Practice before polish.</h2>
            <p className="m-0 leading-7 text-white/62">
              {data?.recommendations[0] ?? "Take one idea and retrieve it without notes today."}
            </p>
          </div>
          <Link className="text-sm font-semibold text-gold" to="/quizzes">
            Generate a quick assessment
          </Link>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.85fr]">
        <Card className="min-h-80">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="eyebrow m-0">Weekly activity</p>
              <h2 className="mb-0 mt-2 text-xl font-semibold">Learning energy</h2>
            </div>
            <Activity className="h-5 w-5 text-sky" />
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={data?.weeklyActivity.length ? data.weeklyActivity : [{ topic: "Start", minutes: 0 }]}>
              <defs>
                <linearGradient id="minutes" x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="#58e0b7" stopOpacity={0.55} />
                  <stop offset="1" stopColor="#58e0b7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="topic" stroke="rgba(255,255,255,.35)" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "#0d1c21", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Area dataKey="minutes" stroke="#58e0b7" fill="url(#minutes)" type="monotone" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <p className="eyebrow m-0">Recommended next</p>
          <div className="mt-5 grid gap-4">
            {(data?.recommendations ?? ["Create a path to unlock tutor recommendations."]).map((item, index) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Badge className="text-mint">Step {index + 1}</Badge>
                </div>
                <p className="m-0 leading-7 text-white/72">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow m-0">AI insight</p>
            <h2 className="mb-0 mt-2 text-xl font-semibold">{data?.insight ?? "Mastery grows after your first practice run."}</h2>
          </div>
          <Link className="text-sm font-semibold text-sky" to="/analytics">
            Open analytics
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {(data?.topics ?? []).slice(0, 3).map((topic) => (
            <div key={topic._id} className="rounded-lg border border-white/10 bg-black/15 p-4">
              <div className="mb-3 flex justify-between gap-3">
                <strong>{topic.topic}</strong>
                <span className="text-sm text-white/48">{topic.mastery}%</span>
              </div>
              <Progress value={topic.mastery} />
            </div>
          ))}
          {!data?.topics.length && <p className="m-0 text-white/52">Your topic map appears after quizzes and progress logs.</p>}
        </div>
      </Card>
    </Page>
  );
}
