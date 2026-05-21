import * as ScrollArea from "@radix-ui/react-scroll-area";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileUp, SendHorizonal, Sparkles } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { api, streamTutor } from "@/lib/api";
import type { Conversation } from "@/types/api";

type ChatMessage = { role: "user" | "model"; text: string };

export function TutorPage() {
  const queryClient = useQueryClient();
  const [conversationId, setConversationId] = useState<string>();
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const conversations = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => (await api.get<{ conversations: Conversation[] }>("/ai/conversations")).data.conversations,
  });
  const selected = conversations.data?.find((conversation) => conversation._id === conversationId);
  const messages = useMemo(
    () => (localMessages.length ? localMessages : selected?.messages ?? []),
    [localMessages, selected],
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim() || pending) return;
    const message = draft;
    setDraft("");
    setPending(true);
    setLocalMessages((current) => [...current, { role: "user", text: message }, { role: "model", text: "" }]);
    try {
      await streamTutor({
        message,
        conversationId,
        files,
        onChunk: (text, id) => {
          if (id) setConversationId(id);
          setLocalMessages((current) => {
            const next = [...current];
            next[next.length - 1] = { role: "model", text: `${next[next.length - 1].text}${text}` };
            return next;
          });
        },
      });
      setFiles([]);
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
    } catch {
      setLocalMessages((current) => [
        ...current,
        { role: "model", text: "The tutor stream stopped early. Check the AI key and try again." },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <Page eyebrow="AI Tutor" title="Think out loud with a patient tutor">
      <section className="grid gap-4 xl:grid-cols-[18rem_1fr]">
        <Card className="h-fit">
          <div className="mb-4 flex items-center justify-between">
            <p className="eyebrow m-0">Sessions</p>
            <Button size="sm" variant="outline" onClick={() => { setConversationId(undefined); setLocalMessages([]); }}>
              New
            </Button>
          </div>
          <div className="grid gap-2">
            {conversations.data?.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => {
                  setConversationId(conversation._id);
                  setLocalMessages(conversation.messages);
                }}
                className={`rounded-lg border p-3 text-left text-sm transition ${
                  conversation._id === conversationId ? "border-mint/40 bg-mint/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                }`}
              >
                <span className="line-clamp-2">{conversation.title}</span>
              </button>
            ))}
            {!conversations.data?.length && <p className="m-0 text-sm text-white/48">Your tutor sessions persist here.</p>}
          </div>
        </Card>
        <Card className="grid min-h-[calc(100vh-11rem)] grid-rows-[1fr_auto] gap-4 p-3 sm:p-5">
          <ScrollArea.Root className="overflow-hidden rounded-lg border border-white/10 bg-black/15">
            <ScrollArea.Viewport className="h-[calc(100vh-21rem)] min-h-80 w-full p-4">
              <div className="grid gap-4">
                {!messages.length && (
                  <div className="grid min-h-72 content-center justify-items-start gap-3">
                    <Sparkles className="h-7 w-7 text-mint" />
                    <h2 className="m-0 text-2xl font-semibold">Bring a question or your notes.</h2>
                    <p className="m-0 max-w-xl leading-7 text-white/58">
                      The tutor nudges with questions, examples, and feedback before handing over a finished answer.
                    </p>
                  </div>
                )}
                {messages.map((message, index) => (
                  <article
                    key={`${message.role}-${index}`}
                    className={`max-w-3xl rounded-lg border p-4 leading-7 ${
                      message.role === "user"
                        ? "ml-auto border-sky/25 bg-sky/10"
                        : "border-white/10 bg-white/[0.05] text-white/76"
                    }`}
                  >
                    <p className="mb-2 mt-0 text-xs font-semibold uppercase text-white/42">{message.role === "user" ? "You" : "Tutor"}</p>
                    <p className="m-0 whitespace-pre-wrap">{message.text || "..."}</p>
                  </article>
                ))}
              </div>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar className="flex w-2.5 p-0.5" orientation="vertical">
              <ScrollArea.Thumb className="flex-1 rounded-full bg-white/20" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
          <form className="grid gap-3" onSubmit={submit}>
            <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Explain closures with a mental model, then quiz me..." />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-white/68">
                <FileUp className="h-4 w-4" />
                Notes
                <input
                  className="hidden"
                  type="file"
                  accept=".pdf,image/*,.txt"
                  multiple
                  onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
                />
              </label>
              <div className="flex flex-1 flex-wrap justify-end gap-2">
                {files.map((file) => <Badge key={file.name}>{file.name}</Badge>)}
                <Button disabled={pending || !draft.trim()} type="submit">
                  <SendHorizonal className="h-4 w-4" /> Send
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </section>
    </Page>
  );
}
