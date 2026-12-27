import { useEffect, useState } from "react";
import { useLoaderData, useRouter, useSearchParams } from "@/lib/router";
import { Plus, Pencil, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FilterBar from "@/components/portal/FilterBar";
import { PageHeader, DeleteButton, EmptyState } from "@/components/admin/ui";
import ContentForm from "@/components/admin/ContentForm";
import { adminListLibrary, adminDeleteLibraryItem } from "@/lib/admin-fns";
import { can } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";
import { LIBRARY_CATEGORIES, labelFor, formatDate } from "@/lib/portal-data";

const ALL = "__all__";

export async function adminLibraryLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return adminListLibrary({ data: { search: sp.get("search") || undefined, category: sp.get("category") || undefined, limit: 15 } });
}

export default function AdminLibrary() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, category: sp.get("category") || undefined };
  const router = useRouter();
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState({ open: false, record: null });
  const { user } = useAuth();
  const canAdd = can(user, "library", "add");
  const canEdit = can(user, "library", "edit");
  const canDelete = can(user, "library", "delete");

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
    setLoading(true);
    try {
      const page = await adminListLibrary({ data: { ...search, cursor, limit: 15 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await adminDeleteLibraryItem({ data: { id } });
      toast.success("Resource deleted");
      router.invalidate();
    } catch {
      toast.error("Could not delete the resource.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Content Library"
        description="Upload documents, videos and pictures with categorised details to maintain and manage the library."
        action={canAdd && (
          <Button onClick={() => setDialog({ open: true, record: null })}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Resource
          </Button>
        )}
      />

      <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by title, author or description…">
        <Select value={search.category ?? ALL} onValueChange={(value) => updateSearch({ category: value })}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {LIBRARY_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </FilterBar>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No resources found" hint="Add a resource or adjust your search." /></div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden sm:table-cell">Published</TableHead>
                <TableHead className="hidden sm:table-cell">Access</TableHead>
                <TableHead className="hidden lg:table-cell">Status</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.author || "—"}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="secondary">{labelFor(LIBRARY_CATEGORIES, item.category)}</Badge></TableCell>
                  <TableCell className="hidden sm:table-cell">{formatDate(item.publish_date)}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {item.access === "restricted" ? <span className="flex items-center gap-1 text-xs font-medium text-gold"><Lock className="h-3.5 w-3.5" /> Restricted</span> : "Public"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell capitalize">{item.status}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {canEdit && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit" onClick={() => setDialog({ open: true, record: item })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && <DeleteButton onConfirm={() => onDelete(item.id)} />}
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

      <ContentForm
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        initial={dialog.record}
        onSaved={() => router.invalidate()}
      />
    </div>
  );
}
