import { useEffect, useState } from "react";
import { useLoaderData, useSearchParams } from "@/lib/router";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHero from "@/components/portal/PageHero";
import FilterBar from "@/components/portal/FilterBar";
import { LibraryCard } from "@/components/portal/Cards";
import { listLibrary } from "@/lib/server-fns";
import { LIBRARY_CATEGORIES } from "@/lib/portal-data";

const ALL = "__all__";

export async function libraryLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return listLibrary({ data: { search: sp.get("search") || undefined, category: sp.get("category") || undefined, limit: 12 } });
}

export default function LibraryList() {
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
      const page = await listLibrary({ data: { ...search, cursor, limit: 12 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Content Library"
        title="Lectures, videos, study material & archives"
        description="UPAAC's knowledge resources on Astronomy and Space Science — organised by category and available to stakeholders in digital form."
      />
      <section className="portal-container py-10 lg:py-14">
        <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by title, author or topic…">
          <Select value={search.category ?? ALL} onValueChange={(value) => updateSearch({ category: value })}>
            <SelectTrigger className="w-full sm:w-52"><SelectValue placeholder="All categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {LIBRARY_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterBar>

        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" /> Restricted resources are available to registered users after sign-in.
        </p>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <p className="font-heading text-lg font-semibold text-primary">No resources found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different category or search term.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <LibraryCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {cursor && (
          <div className="mt-10 flex justify-center">
            <Button variant="outline" onClick={loadMore} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Load more resources
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
