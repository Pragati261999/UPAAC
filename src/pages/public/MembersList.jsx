import { useEffect, useState } from "react";
import { useLoaderData, useSearchParams } from "@/lib/router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHero from "@/components/portal/PageHero";
import FilterBar from "@/components/portal/FilterBar";
import { MemberCard } from "@/components/portal/Cards";
import { listMembers } from "@/lib/server-fns";
import { MEMBER_CATEGORIES } from "@/lib/portal-data";

const ALL = "__all__";

export async function membersLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return listMembers({ data: { search: sp.get("search") || undefined, category: sp.get("category") || undefined, limit: 12 } });
}

export default function MembersList() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, category: sp.get("category") || undefined };
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setItems(data.items ?? []);
    setCursor(data.next_cursor);
  }, [data]);

  const updateSearch = (patch) => {
    const next = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) {
      const val = k === "category" && v === ALL ? undefined : v || undefined;
      if (val) next.set(k, val);
      else next.delete(k);
    }
    setSp(next, { replace: true });
  };

  const loadMore = async () => {
    if (!cursor) return;
    setLoading(true);
    try {
      const page = await listMembers({ data: { search: search.search, category: search.category, cursor, limit: 12 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Member Directory"
        title="The people of UPAAC"
        description="Details of UPAAC members since inception — their experience, achievements, research and contributions towards Astronomy."
      />
      <section className="portal-container py-10 lg:py-14">
        <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by name, institution or research area…">
          <Select value={search.category ?? ALL} onValueChange={(value) => updateSearch({ category: value })}>
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {MEMBER_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterBar>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <p className="font-heading text-lg font-semibold text-primary">No members found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search term or category.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <MemberCard key={m.id} member={m} />
            ))}
          </div>
        )}

        {cursor && (
          <div className="mt-10 flex justify-center">
            <Button variant="outline" onClick={loadMore} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Load more members
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
