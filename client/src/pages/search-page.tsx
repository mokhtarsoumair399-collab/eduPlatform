import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { Page } from "@/components/features/page";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Conversation, LearningPath } from "@/types/api";

type Result = {
  paths: LearningPath[];
  conversations: Pick<Conversation, "_id" | "title">[];
  bookmarks: { _id: string; title: string; note?: string; kind: string }[];
};

export function SearchPage() {
  const [query, setQuery] = useState("");
  const results = useQuery({
    queryKey: ["search", query],
    enabled: query.trim().length > 1,
    queryFn: async () => (await api.get<Result>("/progress/search", { params: { q: query } })).data,
  });

  return (
    <Page eyebrow="Search" title="Find learning material across LearnForge">
      <Card>
        <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/15 px-3">
          <Search className="h-5 w-5 text-white/38" />
          <Input
            className="border-0 bg-transparent px-0 focus:border-0"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search paths, saved chats, and bookmarks"
          />
        </label>
      </Card>
      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <p className="eyebrow m-0">Paths</p>
          <div className="mt-4 grid gap-3">
            {results.data?.paths.map((path) => (
              <article key={path._id ?? path.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <Badge>{path.category}</Badge>
                <h2 className="mb-2 mt-3 text-lg font-semibold">{path.title}</h2>
                <p className="m-0 text-sm leading-6 text-white/55">{path.description}</p>
              </article>
            ))}
          </div>
        </Card>
        <Card>
          <p className="eyebrow m-0">Conversations</p>
          <div className="mt-4 grid gap-3">
            {results.data?.conversations.map((conversation) => (
              <article key={conversation._id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <Badge>Chat</Badge>
                <h2 className="mb-0 mt-3 text-lg font-semibold">{conversation.title}</h2>
              </article>
            ))}
          </div>
        </Card>
        <Card>
          <p className="eyebrow m-0">Bookmarks</p>
          <div className="mt-4 grid gap-3">
            {results.data?.bookmarks.map((bookmark) => (
              <article key={bookmark._id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <Badge>{bookmark.kind}</Badge>
                <h2 className="mb-2 mt-3 text-lg font-semibold">{bookmark.title}</h2>
                <p className="m-0 text-sm text-white/55">{bookmark.note}</p>
              </article>
            ))}
          </div>
        </Card>
      </section>
    </Page>
  );
}
