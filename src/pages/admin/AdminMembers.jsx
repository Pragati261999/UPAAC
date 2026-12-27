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
import MemberForm from "@/components/admin/MemberForm";
import { adminListMembers, adminDeleteMember } from "@/lib/admin-fns";
import { can } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";
import { MEMBER_CATEGORIES } from "@/lib/portal-data";

const ALL = "__all__";

export async function adminMembersLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return adminListMembers({ data: { search: sp.get("search") || undefined, category: sp.get("category") || undefined, limit: 15 } });
}

export default function AdminMembers() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, category: sp.get("category") || undefined };
  const router = useRouter();
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState({ open: false, record: null });
  const { user } = useAuth();
  const canAdd = can(user, "members", "add");
  const canEdit = can(user, "members", "edit");
  const canDelete = can(user, "members", "delete");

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
      const page = await adminListMembers({ data: { ...search, cursor, limit: 15 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await adminDeleteMember({ data: { id } });
      toast.success("Member deleted");
      router.invalidate();
    } catch {
      toast.error("Could not delete the member.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Members"
        description="Maintain details of all UPAAC members since inception."
        action={canAdd && (
          <Button onClick={() => setDialog({ open: true, record: null })}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Member
          </Button>
        )}
      />

      <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by name, institution or membership ID…">
        <Select value={search.category ?? ALL} onValueChange={(value) => updateSearch({ category: value })}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {MEMBER_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </FilterBar>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No members found" hint="Add a member or adjust your search." /></div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden lg:table-cell">Institution</TableHead>
                <TableHead className="hidden sm:table-cell">Since</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{m.full_name}</p>
                    <p className="text-xs text-muted-foreground">{m.designation || "Member"}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="secondary">{m.membership_type || "—"}</Badge></TableCell>
                  <TableCell className="hidden max-w-[220px] truncate lg:table-cell">{m.institution || "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{m.join_year || "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell capitalize">{m.status}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {canEdit && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit" onClick={() => setDialog({ open: true, record: m })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && <DeleteButton onConfirm={() => onDelete(m.id)} />}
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

      <MemberForm
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        initial={dialog.record}
        onSaved={() => router.invalidate()}
      />
    </div>
  );
}
