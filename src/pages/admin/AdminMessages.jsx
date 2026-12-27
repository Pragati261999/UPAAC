import { useEffect, useState } from "react";
import { useLoaderData, useRouter, useSearchParams } from "@/lib/router";
import { Loader2, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FilterBar from "@/components/portal/FilterBar";
import { PageHeader, DeleteButton, EmptyState } from "@/components/admin/ui";
import { adminListMessages, adminUpdateMessage, adminDeleteMessage } from "@/lib/admin-fns";
import { can } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";
import { formatDate } from "@/lib/portal-data";

const ALL = "__all__";

export async function adminMessagesLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return adminListMessages({ data: { search: sp.get("search") || undefined, status: sp.get("status") || undefined, limit: 20 } });
}

export default function AdminMessages() {
  const data = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const search = { search: sp.get("search") || undefined, status: sp.get("status") || undefined };
  const router = useRouter();
  const [items, setItems] = useState(data.items ?? []);
  const [cursor, setCursor] = useState(data.next_cursor);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const canEdit = can(user, "messages", "edit");
  const canDelete = can(user, "messages", "delete");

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
      const page = await adminListMessages({ data: { ...search, cursor, limit: 20 } });
      setItems((prev) => [...prev, ...(page.items ?? [])]);
      setCursor(page.next_cursor);
    } finally {
      setLoading(false);
    }
  };

  const setStatus = async (id, status) => {
    try {
      await adminUpdateMessage({ data: { id, status } });
      toast.success("Message marked as " + status);
      router.invalidate();
    } catch {
      toast.error("Could not update the message.");
    }
  };

  const onDelete = async (id) => {
    try {
      await adminDeleteMessage({ data: { id } });
      toast.success("Message deleted");
      router.invalidate();
    } catch {
      toast.error("Could not delete the message.");
    }
  };

  return (
    <div>
      <PageHeader title="Messages" description="Enquiries and feedback submitted through the portal's contact page." />

      <FilterBar search={search.search} onSearch={(term) => updateSearch({ search: term })} placeholder="Search by name, email or subject…">
        <Select value={search.status ?? ALL} onValueChange={(value) => updateSearch({ status: value })}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="responded">Responded</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No messages found" hint="Messages sent through the contact page will appear here." /></div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((msg) => (
            <Card key={msg.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-heading text-base font-semibold text-primary">{msg.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(msg.created_date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <Select value={msg.status} onValueChange={(value) => setStatus(msg.id, value)}>
                        <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="read">Read</SelectItem>
                          <SelectItem value="responded">Responded</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {canDelete && <DeleteButton onConfirm={() => onDelete(msg.id)} />}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{msg.name}</span>
                  <a href={`mailto:${msg.email}`} className="flex items-center gap-1.5 hover:text-primary"><Mail className="h-3.5 w-3.5" /> {msg.email}</a>
                  {msg.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {msg.phone}</span>}
                </div>
                <p className="mt-3 whitespace-pre-line rounded-lg bg-muted/60 p-4 text-sm leading-relaxed text-foreground/85">{msg.message}</p>
                {msg.status === "new" && <Badge className="mt-3">New</Badge>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {cursor && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Load more
          </Button>
        </div>
      )}
    </div>
  );
}
