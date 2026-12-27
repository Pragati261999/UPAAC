import { useEffect, useState } from "react";
import { useLoaderData, useRouter, useSearchParams } from "@/lib/router";
import { Plus, Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FilterBar from "@/components/portal/FilterBar";
import { PageHeader, DeleteButton, EmptyState } from "@/components/admin/ui";
import ActivityForm from "@/components/admin/ActivityForm";
import { adminListActivities, adminDeleteActivity } from "@/lib/admin-fns";
import { can } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";
import { ACTIVITY_TYPES, labelFor, formatDate } from "@/lib/portal-data";

const ALL = "__all__";

export async function adminActivitiesLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return adminListActivities({ data: { search: sp.get("search") || undefined, status: sp.get("status") || undefined, limit: 15 } });
}

export default function AdminActivities() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, status: sp.get("status") || undefined };
  const router = useRouter();
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState({ open: false, record: null });
  const { user } = useAuth();
  const canAdd = can(user, "activities", "add");
  const canEdit = can(user, "activities", "edit");
  const canDelete = can(user, "activities", "delete");

  useEffect(() => {
    setItems(data.items ?? []);
    setCursor(data.next_cursor);
  }, [data]);

  const updateSearch = (patch) => {
    const next = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) {
      const val = k === "status" && v === ALL ? undefined : v || undefined;
      if (val) next.set(k, val);
      else next.delete(k);
    }
    setSp(next, { replace: true });
  };

  const loadMore = async () => {
    setLoading(true);
    try {
      const page = await adminListActivities({ data: { ...search, cursor, limit: 15 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await adminDeleteActivity({ data: { id } });
      toast.success("Activity deleted");
      router.invalidate();
    } catch {
      toast.error("Could not delete the activity.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Activities"
        description="Publish upcoming activities, workshops and competitive programmes — and archive past ones."
        action={canAdd && (
          <Button onClick={() => setDialog({ open: true, record: null })}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Activity
          </Button>
        )}
      />

      <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by title, venue or summary…">
        <Select value={search.status ?? ALL} onValueChange={(value) => updateSearch({ status: value })}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="ongoing">Ongoing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No activities found" hint="Add an activity or adjust your search." /></div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden lg:table-cell">Public</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{a.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.venue || "—"}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="secondary">{labelFor(ACTIVITY_TYPES, a.type)}</Badge></TableCell>
                  <TableCell className="hidden sm:table-cell">{formatDate(a.start_date)}</TableCell>
                  <TableCell className="hidden sm:table-cell capitalize">{a.status}</TableCell>
                  <TableCell className="hidden lg:table-cell">{a.is_public === false ? "Hidden" : "Visible"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {canEdit && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit" onClick={() => setDialog({ open: true, record: a })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && <DeleteButton onConfirm={() => onDelete(a.id)} />}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {cursor && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Load more
          </Button>
        </div>
      )}

      <ActivityForm
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        initial={dialog.record}
        onSaved={() => router.invalidate()}
      />
    </div>
  );
}
