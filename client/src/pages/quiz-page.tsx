import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Code2, MessageCircleQuestion, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { Assessment } from "@/types/api";

export function QuizPage() {
  const [answers, setAnswers] = useState<string[]>([]);
  const create = useMutation({
    mutationFn: async (payload: Record<string, FormDataEntryValue>) =>
      (await api.post<{ assessment: Assessment }>("/ai/quizzes", payload)).data.assessment,
    onSuccess: (quiz) => setAnswers(Array.from({ length: quiz.questions.length }, () => "")),
  });
  const grade = useMutation({
    mutationFn: async () =>
      (await api.post<{ score: number; feedback: { correct: boolean; answer: string; explanation: string }[] }>(
        `/ai/quizzes/${create.data?._id}/grade`,
        { answers },
      )).data,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate(Object.fromEntries(new FormData(event.currentTarget).entries()));
  }

  return (
    <Page eyebrow="Assessment" title="Generate an adaptive feedback loop">
      <section className="grid gap-4 xl:grid-cols-[20rem_1fr]">
        <Card className="h-fit">
          <form className="grid gap-3" onSubmit={submit}>
            <Input name="topic" placeholder="Topic: React state" required />
            <Input name="level" placeholder="Level" defaultValue="adaptive" />
            <Button disabled={create.isPending} type="submit">
              <Sparkles className="h-4 w-4" /> Create quiz
            </Button>
          </form>
          <p className="mb-0 mt-5 text-sm leading-6 text-white/52">
            Mixes multiple choice, open-ended reasoning, and coding prompts while emphasizing weak topics.
          </p>
        </Card>
        <Card className="min-h-[32rem]">
          {create.data ? (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge>{create.data.difficulty}</Badge>
                  <h2 className="mb-0 mt-3 text-2xl font-semibold">{create.data.topic}</h2>
                </div>
                <Button onClick={() => grade.mutate()} disabled={grade.isPending}>
                  Grade answers
                </Button>
              </div>
              {create.data.questions.map((question, index) => {
                const Icon =
                  question.type === "coding" ? Code2 : question.type === "open-ended" ? MessageCircleQuestion : CheckCircle2;
                return (
                  <article key={question.prompt} className="rounded-lg border border-white/10 bg-black/15 p-4">
                    <div className="mb-3 flex items-start gap-3">
                      <Icon className="mt-1 h-4 w-4 shrink-0 text-mint" />
                      <div>
                        <Badge>{question.type}</Badge>
                        <p className="mb-0 mt-3 leading-7">{question.prompt}</p>
                      </div>
                    </div>
                    {question.options?.length ? (
                      <div className="grid gap-2">
                        {question.options.map((option) => (
                          <label key={option} className="flex gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3">
                            <input
                              type="radio"
                              name={`answer-${index}`}
                              onChange={() =>
                                setAnswers((current) => current.map((answer, item) => (item === index ? option : answer)))
                              }
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <Textarea
                        value={answers[index]}
                        onChange={(event) =>
                          setAnswers((current) => current.map((answer, item) => (item === index ? event.target.value : answer)))
                        }
                        placeholder="Your answer"
                      />
                    )}
                    {grade.data?.feedback[index] && (
                      <div className={`mt-3 rounded-lg border p-3 text-sm ${grade.data.feedback[index].correct ? "border-mint/25 bg-mint/10" : "border-coral/25 bg-coral/10"}`}>
                        <strong>{grade.data.feedback[index].correct ? "Correct" : `Answer: ${grade.data.feedback[index].answer}`}</strong>
                        <p className="mb-0 mt-2 leading-6">{grade.data.feedback[index].explanation}</p>
                      </div>
                    )}
                  </article>
                );
              })}
              {grade.data && <p className="m-0 text-2xl font-semibold text-gold">Score: {grade.data.score}%</p>}
            </div>
          ) : (
            <p className="m-0 leading-7 text-white/52">Choose a topic and LearnForge will draft the assessment.</p>
          )}
        </Card>
      </section>
    </Page>
  );
}
