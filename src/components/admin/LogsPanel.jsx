import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/router";
import { Loader2 } from "lucide-react";
import FilterBar from "@/components/portal/FilterBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listActivityLogs } from "@/lib/portal-auth-fns";

const MODULES = ["Authentication", "Users", "Members", "Activities", "Content Library", "Announcements", "Subscribers", "Messages", "Notifications", "Settings"];

const ACTIONS = [
  { value: "login", label: "Login" },
  { value: "logout", label: "Logout" },
  { value: "create", label: "Created" },
  { value: "update", label: "Updated" },
  { value: "delete", label: "Deleted" },
  { value: "role_change", label: "Role change" },
  { value: "status_change", label: "Status change" },
  { value: "settings", label: "Settings" },
  { value: "broadcast", label: "Broadcast" },
];

const ACTION_STYLES = {
  login: "bg-emerald-500/15 text-emerald-300",
  logout: "bg-slate-500/15 text-slate-300",
  create: "bg-blue-500/15 text-blue-300",
  update: "bg-amber-500/15 text-amber-300",
  delete: "bg-destructive/10 text-destructive",
  role_change: "bg-purple-500/15 text-purple-300",
  status_change: "bg-pink-500/15 text-pink-300",
  settings: "bg-blue-500/15 text-blue-300",
  broadcast: "bg-blue-500/15 text-blue-300",
};

const ALL = "all";

const formatWhen = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

// Sign-in history and administrative activity, with module/action filters and paging.
export default function LogsPanel({ page, filters, onFilterChange }) {
  const load = useServerFn(listActivityLogs);
  const [items, setItems] = useState(page?.items ?? []);
  const [cursor, setCursor] = useState(page?.next_cursor ?? null);
  const [hasMore, setHasMore] = useState(Boolean(page?.has_more));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setItems(page?.items ?? []);
    setCursor(page?.next_cursor ?? null);
    setHasMore(Boolean(page?.has_more));
  }, [page]);

  const setFilter = (patch) => {
    const next = { ...filters, ...patch };
    Object.keys(next).forEach((k) => {
      if (!next[k] || next[k] === ALL) delete next[k];
    });
    onFilterChange(next);
  };

  const loadMore = async () => {
    if (!cursor || loading) return;
    setLoading(true);
    try {
      const next = await load({ data: { ...filters, cursor, limit: 25 } });
      setItems((prev) => [...prev, ...(next.items ?? [])]);
      setCursor(next.next_cursor ?? null);
      setHasMore(Boolean(next.has_more));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <FilterBar search={filters.search ?? ""} onSearch={(term) => setFilter({ search: term })} placeholder="Search by user, target or detail…">
        <Select value={filters.module ?? ALL} onValueChange={(value) => setFilter({ module: value })}>
          <SelectTrigger className="sm:w-44" aria-label="Filter by module">
            <SelectValue placeholder="All modules" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All modules</SelectItem>
            {MODULES.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.action ?? ALL} onValueChange={(value) => setFilter({ action: value })}>
          <SelectTrigger className="sm:w-40" aria-label="Filter by action">
            <SelectValue placeholder="All actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All actions</SelectItem>
            {ACTIONS.map((a) => (
              <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[160px]">When</TableHead>
              <TableHead>User</TableHead>
              <TableHead className="w-[140px]">Action</TableHead>
              <TableHead className="hidden md:table-cell">Target</TableHead>
              <TableHead className="hidden lg:table-cell">Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No activity recorded yet.
                </TableCell>
              </TableRow>
            )}
            {items.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{formatWhen(log.created_date)}</TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-foreground">{log.actor_name || log.actor_email || "—"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {log.actor_email}
                    {log.actor_role ? ` · ${log.actor_role.replace("_", " ")}` : ""}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge className={`${ACTION_STYLES[log.action] ?? "bg-muted text-muted-foreground"} hover:bg-transparent`}>
                    {ACTIONS.find((a) => a.value === log.action)?.label ?? log.action}
                  </Badge>
                  <p className="mt-1 text-[11px] text-muted-foreground">{log.module}</p>
                </TableCell>
                <TableCell className="hidden max-w-[220px] truncate text-sm text-foreground md:table-cell">{log.target || "—"}</TableCell>
                <TableCell className="hidden max-w-[260px] truncate text-sm text-muted-foreground lg:table-cell">{log.detail || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}