import { useEffect, useState } from "react";
import { useLoaderData, useRouter, useSearchParams } from "@/lib/router";
import { Loader2, Download, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import FilterBar from "@/components/portal/FilterBar";
import { PageHeader, DeleteButton, EmptyState } from "@/components/admin/ui";
import BroadcastDialog from "@/components/admin/BroadcastDialog";
import SubscriptionDecision from "@/components/admin/SubscriptionDecision";
import { adminListSubscribers, adminDeleteSubscriber } from "@/lib/admin-fns";
import { can, isSuperAdmin } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";
import { formatDate } from "@/lib/portal-data";

const STATUS_LABELS = { pending: "Pending", active: "Approved", rejected: "Rejected", unsubscribed: "Unsubscribed" };
const STATUS_STYLES = {
  pending: "bg-amber-500/15 text-amber-300 hover:bg-amber-500/15",
  active: "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15",
  rejected: "bg-destructive/10 text-destructive hover:bg-destructive/10",
  unsubscribed: "bg-muted text-muted-foreground hover:bg-muted",
};

export async function adminSubscribersLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return adminListSubscribers({ data: { search: sp.get("search") || undefined, limit: 20 } });
}

export default function AdminSubscribers() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined };
  const router = useRouter();
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const { user } = useAuth();
  const superAdmin = isSuperAdmin(user);
  const canSend = can(user, "subscribers", "add");
  const canDownload = can(user, "subscribers", "download");
  const canDelete = can(user, "subscribers", "delete");

  useEffect(() => {
    setItems(data.items ?? []);
    setCursor(data.next_cursor);
  }, [data]);

  const loadMore = async () => {
    setLoading(true);
    try {
      const page = await adminListSubscribers({ data: { search: search.search, cursor, limit: 20 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await adminDeleteSubscriber({ data: { id } });
      toast.success("Request removed");
      router.invalidate();
    } catch {
      toast.error("Could not remove the request.");
    }
  };

  const exportCsv = () => {
    const rows = [
      ["Name", "Email", "Phone", "Membership type", "Status", "Membership ID", "Approved on", "Valid until", "Requested on"],
      ...items.map((s) => [
        s.full_name, s.email, s.phone || "", s.membership_type || "", STATUS_LABELS[s.status] || s.status,
        s.membership_id || "", formatDate(s.approved_at), s.valid_until ? formatDate(s.valid_until) : "",
        formatDate(s.created_date),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "upaac-membership-requests.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Membership Requests"
        description="Subscription requests submitted from the public website. The Super Admin approves or rejects each request; approval activates the membership, issues a Membership ID and enables login access (default password Upaac@123)."
        action={
          <div className="flex flex-wrap gap-2">
            {canSend && (
              <Button onClick={() => setBroadcastOpen(true)}>
                <Send className="mr-1.5 h-4 w-4" /> Send Update
              </Button>
            )}
            {canDownload && (
              <Button variant="outline" onClick={exportCsv} disabled={items.length === 0}>
                <Download className="mr-1.5 h-4 w-4" /> Export CSV
              </Button>
            )}
          </div>
        }
      />

      <FilterBar search={search.search} onSearch={(term) => setSp(term ? { search: term } : {}, { replace: true })} placeholder="Search by name, email or phone…" />

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No membership requests yet" hint="Subscription requests from the public website will appear here." /></div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead className="hidden md:table-cell">Contact</TableHead>
                <TableHead className="hidden lg:table-cell">Membership type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden xl:table-cell">Membership details</TableHead>
                <TableHead className="w-56 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{s.full_name}</p>
                    <p className="text-xs text-muted-foreground">Requested {formatDate(s.created_date)}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <p className="text-sm">{s.email}</p>
                    <p className="text-xs text-muted-foreground">{s.phone || "—"}</p>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{s.membership_type || "—"}</TableCell>
                  <TableCell>
                    <Badge className={STATUS_STYLES[s.status] || STATUS_STYLES.unsubscribed}>
                      {STATUS_LABELS[s.status] || s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    {s.membership_id ? (
                      <div className="text-xs">
                        <p className="font-medium text-foreground">{s.membership_id}</p>
                        <p className="text-muted-foreground">
                          Approved {formatDate(s.approved_at)} · Valid {s.valid_until ? formatDate(s.valid_until) : "—"}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {s.status === "pending" ? (
                        superAdmin ? (
                          <SubscriptionDecision request={s} />
                        ) : (
                          <span className="text-xs text-muted-foreground">Awaiting Super Admin</span>
                        )
                      ) : null}
                      {canDelete && <DeleteButton onConfirm={() => onDelete(s.id)} label="Remove request" />}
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

      <BroadcastDialog open={broadcastOpen} onOpenChange={setBroadcastOpen} />
    </div>
  );
}
