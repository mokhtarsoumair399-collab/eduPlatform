import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus, TrendingUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import type { Overview } from "@/types/api";

type Bookmark = { _id: string; title: string; url: string; kind: string; note?: string };

export function AnalyticsPage() {
  const queryClient = useQueryClient();
  const [topic, setTopic] = useState("State management");
  const overview = useQuery({
    queryKey: ["overview"],
    queryFn: async () => (await api.get<Overview>("/progress/overview")).data,
  });
  const bookmarks = useQuery({
    queryKey: ["bookmarks"],
    queryFn: async () => (await api.get<{ bookmarks: Bookmark[] }>("/progress/bookmarks")).data.bookmarks,
  });
  const record = useMutation({
    mutationFn: async () => (await api.post("/progress/topics", { topic, masteryDelta: 4, minutes: 15 })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["overview"] }),
  });
  const bookmark = useMutation({
    mutationFn: async (payload: Record<string, FormDataEntryValue>) =>
      (await api.post("/progress/bookmarks", payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    bookmark.mutate(Object.fromEntries(new FormData(event.currentTarget).entries()));
  }

  return (
    <Page eyebrow="Progress" title="Mastery you can inspect">
      <section className="grid gap-4 xl:grid-cols-[1fr_0.7fr]">
        <Card className="min-h-96">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="eyebrow m-0">Topic analytics</p>
              <h2 className="mb-0 mt-2 text-xl font-semibold">Practice minutes and mastery</h2>
            </div>
            <TrendingUp className="h-5 w-5 text-sky" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={overview.data?.weeklyActivity ?? []}>
              <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
              <XAxis dataKey="topic" stroke="rgba(255,255,255,.36)" />
              <YAxis stroke="rgba(255,255,255,.36)" />
              <Tooltip contentStyle={{ background: "#0d1c21", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Bar dataKey="minutes" fill="#67b8ff" radius={[6, 6, 0, 0]} />
              <Bar dataKey="mastery" fill="#58e0b7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <p className="eyebrow m-0">AI insight</p>
          <h2 className="mb-3 mt-3 text-2xl font-semibold">{overview.data?.insight}</h2>
          <p className="leading-7 text-white/58">Log focused study sessions to move topics between quizzes.</p>
          <div className="mt-5 grid gap-2">
            <Input value={topic} onChange={(event) => setTopic(event.target.value)} aria-label="Progress topic" />
            <Button onClick={() => record.mutate()} disabled={record.isPending || topic.length < 2}>
              Add 15 focused minutes
            </Button>
          </div>
        </Card>
      </section>
      <section className="grid gap-4 xl:grid-cols-[0.7fr_1fr]">
        <Card>
          <p className="eyebrow m-0">Bookmark resource</p>
          <form className="mt-4 grid gap-3" onSubmit={save}>
            <Input name="title" placeholder="Resource title" required />
            <Input name="url" placeholder="/paths or https://..." required />
            <select name="kind" className="h-11 rounded-lg border border-white/15 bg-black/20 px-3 text-white">
              <option value="resource">Resource</option>
              <option value="lesson">Lesson</option>
              <option value="video">Video</option>
              <option value="chat">Chat</option>
            </select>
            <Input name="note" placeholder="Why it matters" />
            <Button disabled={bookmark.isPending} type="submit">
              <BookmarkPlus className="h-4 w-4" /> Bookmark
            </Button>
          </form>
        </Card>
        <Card>
          <p className="eyebrow m-0">Saved resources</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {bookmarks.data?.map((item) => (
              <article key={item._id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge>{item.kind}</Badge>
                  <a className="text-sm text-sky" href={item.url}>Open</a>
                </div>
                <strong>{item.title}</strong>
                <p className="mb-0 mt-2 text-sm text-white/52">{item.note ?? "Saved for review."}</p>
              </article>
            ))}
            {!bookmarks.data?.length && <p className="m-0 text-white/52">Saved lessons and links collect here.</p>}
          </div>
        </Card>
      </section>
      <Card>
        <p className="eyebrow m-0">Topic map</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {overview.data?.topics.map((item) => (
            <div key={item._id} className="rounded-lg border border-white/10 bg-black/15 p-4">
              <div className="mb-3 flex justify-between gap-3">
                <strong>{item.topic}</strong>
                <span className="text-white/45">{item.mastery}%</span>
              </div>
              <Progress value={item.mastery} />
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}
