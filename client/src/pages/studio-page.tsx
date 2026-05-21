import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { Clapperboard, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

type Artifact = {
  title?: string;
  markdown?: string;
  keyIdeas?: string[];
  flashcards?: { front: string; back: string }[];
  practiceProblems?: string[];
};

function requestMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data.message ?? fallback;
  }

  return fallback;
}

export function StudioPage() {
  const [advanced, setAdvanced] = useState(false);
  const artifact = useMutation({
    mutationFn: async (payload: Record<string, unknown>) =>
      (await api.post<{ artifact: Artifact }>("/ai/studio", payload)).data.artifact,
  });
  const video = useMutation({
    mutationFn: async (payload: Record<string, unknown>) =>
      (await api.post<{ summary: Record<string, unknown> }>("/ai/youtube", payload)).data.summary,
  });

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    artifact.mutate({
      source: data.get("source"),
      mode: data.get("mode"),
      depth: advanced ? "advanced" : "eli15",
    });
  }

  function summarize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    video.mutate({ url: data.get("url"), depth: advanced ? "advanced" : "eli15" });
  }

  return (
    <Page eyebrow="Content Studio" title="Turn source material into study fuel">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3">
        <span className={!advanced ? "text-mint" : "text-white/55"}>Explain like I am 15</span>
        <Switch checked={advanced} onCheckedChange={setAdvanced} aria-label="Toggle advanced depth" />
        <span className={advanced ? "text-mint" : "text-white/55"}>Advanced</span>
      </div>
      <Tabs defaultValue="generate">
        <TabsList>
          <TabsTrigger value="generate">Generate</TabsTrigger>
          <TabsTrigger value="youtube">YouTube summary</TabsTrigger>
        </TabsList>
        <TabsContent className="mt-4" value="generate">
          <section className="grid gap-4 xl:grid-cols-[0.72fr_1fr]">
            <Card>
              <form className="grid gap-3" onSubmit={create}>
                <Textarea
                  name="source"
                  required
                  minLength={12}
                  placeholder="Paste notes, a lesson, a concept, or a messy explanation you want refined."
                  className="min-h-64"
                />
                <select name="mode" className="h-11 rounded-lg border border-white/15 bg-black/20 px-3 text-white">
                  <option value="explanation">Explanation</option>
                  <option value="summary">Summary</option>
                  <option value="mind-map">Mind map</option>
                  <option value="flashcards">Flashcards</option>
                  <option value="practice">Practice problems</option>
                </select>
                <Button disabled={artifact.isPending} type="submit">
                  <Sparkles className="h-4 w-4" /> {artifact.isPending ? "Generating..." : "Generate"}
                </Button>
                <p className="m-0 text-sm text-white/42">Use at least 12 characters so the generator has real source material.</p>
              </form>
            </Card>
            <Card className="min-h-96">
              <p className="eyebrow m-0">Output</p>
              {artifact.isPending ? (
                <div className="mt-4 grid gap-3" aria-live="polite">
                  <div className="h-7 w-56 animate-pulse rounded bg-white/[0.08]" />
                  <div className="h-24 animate-pulse rounded-lg bg-white/[0.06]" />
                  <p className="m-0 text-white/52">Generating study material with Gemini...</p>
                </div>
              ) : artifact.isError ? (
                <div className="mt-4 rounded-lg border border-coral/25 bg-coral/10 p-4 text-coral" role="alert">
                  {requestMessage(artifact.error, "Content generation failed. Check Gemini configuration and try again.")}
                </div>
              ) : artifact.data ? (
                <div className="mt-4 grid gap-4">
                  <h2 className="m-0 text-2xl font-semibold">{artifact.data.title}</h2>
                  <p className="m-0 whitespace-pre-wrap leading-7 text-white/70">{artifact.data.markdown}</p>
                  <div className="flex flex-wrap gap-2">
                    {artifact.data.keyIdeas?.map((idea) => <Badge key={idea}>{idea}</Badge>)}
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {artifact.data.flashcards?.slice(0, 4).map((card) => (
                      <article key={card.front} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                        <strong className="block">{card.front}</strong>
                        <p className="mb-0 mt-3 text-white/58">{card.back}</p>
                      </article>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 leading-7 text-white/52">Explanations, mind maps, flashcards, quizzes, and practice prompts land here.</p>
              )}
            </Card>
          </section>
        </TabsContent>
        <TabsContent className="mt-4" value="youtube">
          <section className="grid gap-4 xl:grid-cols-[0.55fr_1fr]">
            <Card>
              <form className="grid gap-3" onSubmit={summarize}>
                <Input name="url" type="url" placeholder="https://www.youtube.com/watch?v=..." required />
                <Button disabled={video.isPending} type="submit">
                  <Clapperboard className="h-4 w-4" /> {video.isPending ? "Summarizing..." : "Summarize"}
                </Button>
              </form>
            </Card>
            <Card className="min-h-72">
              <p className="eyebrow m-0">Video brief</p>
              {video.isError ? (
                <div className="mt-4 rounded-lg border border-coral/25 bg-coral/10 p-4 text-coral" role="alert">
                  {requestMessage(video.error, "Video summary failed. Check the URL and Gemini configuration.")}
                </div>
              ) : (
                <pre className="mt-4 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/20 p-4 font-sans leading-7 text-white/68">
                  {video.isPending
                    ? "Summarizing video..."
                    : video.data
                      ? JSON.stringify(video.data, null, 2)
                      : "Summary, takeaways, timeline, and exercises appear here."}
                </pre>
              )}
            </Card>
          </section>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
