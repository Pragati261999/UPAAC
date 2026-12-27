import { useEffect, useState } from "react";
import { useLoaderData, useSearchParams } from "@/lib/router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHero from "@/components/portal/PageHero";
import FilterBar from "@/components/portal/FilterBar";
import { ActivityCard } from "@/components/portal/Cards";
import { listActivities } from "@/lib/server-fns";
import { ACTIVITY_TYPES } from "@/lib/portal-data";

const ALL = "__all__";
const STATUSES = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];

export async function activitiesLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return listActivities({
    data: { search: sp.get("search") || undefined, type: sp.get("type") || undefined, status: sp.get("status") || undefined, limit: 12 },
  });
}

export default function ActivitiesList() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, type: sp.get("type") || undefined, status: sp.get("status") || undefined };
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
      const val = (k === "type" || k === "status") && v === ALL ? undefined : v || undefined;
      if (val) next.set(k, val);
      else next.delete(k);
    }
    setSp(next, { replace: true });
  };

  const loadMore = async () => {
    if (!cursor) return;
    setLoading(true);
    try {
      const page = await listActivities({ data: { ...search, cursor, limit: 12 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Activities"
        title="Events, workshops & competitive programmes"
        description="A digital record of UPAAC's activities since inception — and everything coming up next."
      />
      <section className="portal-container py-10 lg:py-14">
        <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search activities by title, venue or tag…">
          <Select value={search.type ?? ALL} onValueChange={(value) => updateSearch({ type: value })}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="All types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All types</SelectItem>
              {ACTIVITY_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={search.status ?? ALL} onValueChange={(value) => updateSearch({ status: value })}>
            <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterBar>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <p className="font-heading text-lg font-semibold text-primary">No activities found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different filter or search term.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        )}

        {cursor && (
          <div className="mt-10 flex justify-center">
            <Button variant="outline" onClick={loadMore} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Load more activities
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
