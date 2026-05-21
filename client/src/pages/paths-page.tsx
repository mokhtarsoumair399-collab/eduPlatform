import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookPlus, WandSparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { LearningPath } from "@/types/api";

export function PathsPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<LearningPath>();
  const paths = useQuery({
    queryKey: ["paths"],
    queryFn: async () =>
      (await api.get<{ catalog: LearningPath[]; paths: LearningPath[] }>("/learning-paths")).data,
  });
  const generate = useMutation({
    mutationFn: async (payload: Record<string, FormDataEntryValue>) =>
      (await api.post<{ path: LearningPath }>("/learning-paths/generate", payload)).data.path,
    onSuccess: (path) => {
      setSelected(path);
      queryClient.invalidateQueries({ queryKey: ["paths"] });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    generate.mutate(Object.fromEntries(data.entries()));
  }

  const list = [...(paths.data?.paths ?? []), ...(paths.data?.catalog ?? [])];
  const focus = selected ?? list[0];

  return (
    <Page eyebrow="Learning Paths" title="Shape a course around a real goal">
      <section className="grid gap-4 2xl:grid-cols-[22rem_1fr]">
        <div className="grid content-start gap-4">
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <WandSparkles className="h-4 w-4 text-mint" />
              <p className="eyebrow m-0">AI path builder</p>
            </div>
            <form className="grid gap-3" onSubmit={submit}>
              <Textarea name="goal" placeholder="Become confident building MERN apps with authentication and tests." required />
              <Input name="level" placeholder="Current level: beginner" defaultValue="beginner" />
              <Input name="pace" placeholder="Pace: 30 minutes daily" defaultValue="steady" />
              <Input name="preferences" placeholder="Prefer projects, diagrams, spaced repetition..." />
              <Button disabled={generate.isPending} type="submit">
                <BookPlus className="h-4 w-4" /> Generate path
              </Button>
            </form>
          </Card>
          <Card>
            <p className="eyebrow m-0">Library</p>
            <div className="mt-4 grid gap-2">
              {list.map((path) => (
                <button
                  key={`${path._id ?? path.title}`}
                  className={`rounded-lg border p-3 text-left transition ${
                    focus?.title === path.title ? "border-mint/40 bg-mint/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                  }`}
                  onClick={() => setSelected(path)}
                >
                  <span className="mb-2 flex flex-wrap gap-2">
                    <Badge>{path.category}</Badge>
                    <Badge>{path.source}</Badge>
                  </span>
                  <strong className="block">{path.title}</strong>
                </button>
              ))}
            </div>
          </Card>
        </div>
        <Card className="min-h-[40rem] p-4 sm:p-6">
          {focus ? (
            <div className="grid gap-5">
              <header className="border-b border-white/10 pb-5">
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge className="text-mint">{focus.level}</Badge>
                  <Badge>{focus.estimatedHours} hours</Badge>
                </div>
                <h2 className="mb-3 mt-0 text-3xl font-bold">{focus.title}</h2>
                <p className="m-0 max-w-3xl leading-7 text-white/62">{focus.description}</p>
              </header>
              {focus.modules.length ? (
                <div className="grid gap-4">
                  {focus.modules.map((module, index) => (
                    <section key={module.title} className="rounded-lg border border-white/10 bg-black/15 p-4">
                      <p className="eyebrow m-0">Module {index + 1}</p>
                      <h3 className="mb-2 mt-2 text-xl font-semibold">{module.title}</h3>
                      <p className="mb-4 mt-0 text-white/58">{module.outcome}</p>
                      <div className="grid gap-3 lg:grid-cols-2">
                        {module.lessons.map((lesson) => (
                          <article key={lesson.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                            <h4 className="mb-2 mt-0 text-lg font-semibold">{lesson.title}</h4>
                            <p className="mb-3 mt-0 text-sm leading-6 text-white/62">{lesson.summary}</p>
                            <div className="mb-3 flex flex-wrap gap-2">
                              {lesson.skills.map((skill) => <Badge key={skill}>{skill}</Badge>)}
                            </div>
                            {lesson.videoUrl && (
                              <iframe
                                className="aspect-video w-full rounded-lg border border-white/10"
                                src={lesson.videoUrl}
                                title={lesson.title}
                                loading="lazy"
                                allowFullScreen
                              />
                            )}
                          </article>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-white/55">This starter path is ready for custom modules from the AI builder.</p>
              )}
            </div>
          ) : (
            <p className="m-0 text-white/55">Paths appear here after the library loads.</p>
          )}
        </Card>
      </section>
    </Page>
  );
}
