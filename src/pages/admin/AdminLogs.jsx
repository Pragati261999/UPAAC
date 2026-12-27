import { useLoaderData, useSearchParams } from "@/lib/router";
import { PageHeader } from "@/components/admin/ui";
import LogsPanel from "@/components/admin/LogsPanel";
import { listActivityLogs } from "@/lib/portal-auth-fns";

export async function adminLogsLoader({ request }) {
  const sp = new URL(request.url).searchParams;
  return listActivityLogs({
    data: { module: sp.get("module") || undefined, action: sp.get("action") || undefined, search: sp.get("search") || undefined, limit: 25 },
  });
}

export default function AdminLogs() {
  const page = useLoaderData();
  const [sp, setSp] = useSearchParams();
  const filters = { module: sp.get("module") || undefined, action: sp.get("action") || undefined, search: sp.get("search") || undefined };

  const onFilterChange = (next) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next || {})) {
      if (v) params.set(k, v);
    }
    setSp(params, { replace: true });
  };

  return (
    <div>
      <PageHeader
        title="Activity Logs"
        description="Sign-in history and every administrative action taken across the portal."
      />
      <LogsPanel page={page} filters={filters} onFilterChange={onFilterChange} />
    </div>
  );
}
