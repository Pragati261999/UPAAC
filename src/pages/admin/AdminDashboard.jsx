import { Link, useLoaderData } from "@/lib/router";
import { Users, CalendarDays, Library, Megaphone, BellRing, Inbox, ArrowRight, UserPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui";
import SubscriptionDecision from "@/components/admin/SubscriptionDecision";
import { adminStats } from "@/lib/admin-fns";
import { useAuth } from "@/lib/AuthContext";
import { can, isSuperAdmin } from "@/lib/portalRoles";
import { formatDate, labelFor, ACTIVITY_TYPES } from "@/lib/portal-data";

export async function adminDashboardLoader() {
  return adminStats();
}

const STAT_CARDS = [
  { key: "members", label: "Active Members", icon: Users, to: "/admin/members", module: "members" },
  { key: "pendingRequests", label: "Membership Requests", icon: UserPlus, to: "/admin/subscribers", module: "subscribers" },
  { key: "activities", label: "Activities", icon: CalendarDays, to: "/admin/activities", module: "activities" },
  { key: "library", label: "Library Resources", icon: Library, to: "/admin/library", module: "library" },
  { key: "announcements", label: "Announcements", icon: Megaphone, to: "/admin/announcements", module: "announcements" },
  { key: "subscribers", label: "Active Subscribers", icon: BellRing, to: "/admin/subscribers", module: "subscribers" },
  { key: "newMessages", label: "New Messages", icon: Inbox, to: "/admin/messages", module: "messages" },
];

export default function AdminDashboard() {
  const data = useLoaderData() ?? {};
  const { counts = {}, recentMembers = [], upcoming = [], recentMessages = [], recentLibrary = [], pendingSubscribers = [] } = data;
  const { user } = useAuth();
  const superAdmin = isSuperAdmin(user);
  const cards = STAT_CARDS.filter((c) => can(user, c.module, "view"));
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A centralised view of the UPAAC Digital Portal — members, activities, archives and communications."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.key} to={c.to}>
            <Card className="transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-primary">{counts[c.key] ?? 0}</p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary">
                  <c.icon className="h-6 w-6" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {can(user, "subscribers", "view") && (
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-primary">Membership Requests</h2>
                  <p className="text-xs text-muted-foreground">
                    Subscription requests submitted from the public website — awaiting Super Admin approval.
                  </p>
                </div>
                <Button asChild variant="ghost" size="sm"><Link to="/admin/subscribers">View all <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
              </div>
              <div className="mt-4 space-y-3">
                {pendingSubscribers.length === 0 && <p className="text-sm text-muted-foreground">No pending membership requests.</p>}
                {pendingSubscribers.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{s.full_name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.email}{s.phone ? ` · ${s.phone}` : ""} · {s.membership_type || "Membership"} · {formatDate(s.created_date)}
                      </p>
                    </div>
                    {superAdmin ? (
                      <SubscriptionDecision request={s} />
                    ) : (
                      <Badge className="bg-amber-500/15 text-amber-300 hover:bg-amber-500/15">Pending</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Upcoming Activities</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/activities">Manage <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming activities scheduled.</p>}
              {upcoming.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(a.start_date)} · {a.venue || "Venue TBA"}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">{labelFor(ACTIVITY_TYPES, a.type)}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Recently Added Members</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/members">Manage <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {recentMembers.length === 0 && <p className="text-sm text-muted-foreground">No members added yet.</p>}
              {recentMembers.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{m.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.designation || "Member"} · {m.institution || "—"}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">{m.membership_type || "Member"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Latest Messages</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/messages">Open Inbox <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {recentMessages.length === 0 && <p className="text-sm text-muted-foreground">No messages received yet.</p>}
              {recentMessages.map((msg) => (
                <div key={msg.id} className="rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{msg.subject}</p>
                    <Badge variant={msg.status === "new" ? "default" : "secondary"} className="shrink-0 capitalize">{msg.status}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{msg.name} · {msg.email}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Recently Added Resources</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/library">Manage <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {recentLibrary.length === 0 && <p className="text-sm text-muted-foreground">No resources added yet.</p>}
              {recentLibrary.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                  <p className="min-w-0 truncate text-sm font-medium text-foreground">{item.title}</p>
                  <Badge variant="secondary" className="shrink-0 capitalize">{item.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
