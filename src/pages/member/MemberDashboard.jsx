import { Link, useLoaderData } from "@/lib/router";
import { CalendarDays, Megaphone, Library, Users, ArrowRight, UserCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui";
import { listActivities, listNews } from "@/lib/server-fns";
import { formatDate, labelFor, NEWS_CATEGORIES, ORG } from "@/lib/portal-data";
import { roleLabel, membershipStatus, MEMBERSHIP_STATUS_LABELS, userField } from "@/lib/portalRoles";
import { useAuth } from "@/lib/AuthContext";

export async function memberDashboardLoader() {
  const [activities, news] = await Promise.all([
    listActivities({ data: { status: "upcoming", limit: 4 } }),
    listNews({ data: { limit: 5 } }),
  ]);
  return { activities: activities.items ?? [], news: news.items ?? [] };
}

const QUICK_LINKS = [
  { to: "/library", label: "Content Library", hint: "Lectures, videos and study material", icon: Library },
  { to: "/activities", label: "Activities", hint: "Events, workshops and competitions", icon: CalendarDays },
  { to: "/members", label: "Member Directory", hint: "Members since UPAAC's inception", icon: Users },
  { to: "/news", label: "News & Notices", hint: "Announcements from UPAAC", icon: Megaphone },
];

const MEMBERSHIP_STYLES = {
  pending: "bg-amber-500/15 text-amber-300 hover:bg-amber-500/15",
  approved: "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15",
  rejected: "bg-destructive/10 text-destructive hover:bg-destructive/10",
};

export default function MemberDashboard() {
  const { activities, news } = useLoaderData();
  const { user } = useAuth();
  const name = user?.full_name || user?.email || "Member";
  const mStatus = membershipStatus(user);
  const mLabel = MEMBERSHIP_STATUS_LABELS[mStatus] || null;
  const membership = {
    type: userField(user, "membership_type") || "",
    id: userField(user, "membership_id") || "",
    approvedAt: userField(user, "membership_approved_at") || "",
    validUntil: userField(user, "valid_until") || "",
  };

  return (
    <div>
      <PageHeader
        title={`Welcome, ${name}`}
        description="Your UPAAC member dashboard — upcoming activities, announcements and portal resources."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary">
                  <UserCircle className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-heading text-base font-semibold text-primary">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Portal role</dt>
                  <dd><Badge variant="secondary">{roleLabel(user)}</Badge></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Account status</dt>
                  <dd><Badge className="bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15">Active</Badge></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Organisation</dt>
                  <dd className="text-right text-foreground">{ORG.longName}</dd>
                </div>
              </dl>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link to="/contact">Contact UPAAC</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-base font-semibold text-primary">Membership Status</h2>
                {mLabel ? (
                  <Badge className={MEMBERSHIP_STYLES[mStatus]}>{mLabel}</Badge>
                ) : (
                  <Badge variant="secondary">Not registered</Badge>
                )}
              </div>
              {mStatus === "pending" && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Your subscription request has been submitted successfully. Waiting for Super Admin approval.
                </p>
              )}
              {mStatus === "rejected" && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Your membership request was not approved. Please contact UPAAC for details.
                </p>
              )}
              {mStatus === "approved" && (
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Membership type</dt>
                    <dd className="text-right text-foreground">{membership.type || "—"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Membership ID</dt>
                    <dd className="text-right font-medium text-foreground">{membership.id || "—"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Approval date</dt>
                    <dd className="text-right text-foreground">{formatDate(membership.approvedAt)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Validity</dt>
                    <dd className="text-right text-foreground">{membership.validUntil ? formatDate(membership.validUntil) : "—"}</dd>
                  </div>
                </dl>
              )}
              {!mStatus && (
                <>
                  <p className="mt-3 text-sm text-muted-foreground">
                    No membership request is on record for this account. Subscribe to submit a request for Super Admin
                    approval.
                  </p>
                  <Button asChild variant="outline" className="mt-4 w-full">
                    <Link to="/contact" hash="subscribe">Subscribe for membership</Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {QUICK_LINKS.map((q) => (
            <Link key={q.to} to={q.to}>
              <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                <CardContent className="flex items-start gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary">
                    <q.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-semibold text-primary">{q.label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{q.hint}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Upcoming Activities</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/activities">View all <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {activities.length === 0 && <p className="text-sm text-muted-foreground">No upcoming activities scheduled right now.</p>}
              {activities.map((a) => (
                <Link key={a.id} to="/activities/$activityId" params={{ activityId: a.id }} className="block rounded-lg border border-border p-3 hover:border-primary/30">
                  <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(a.start_date)} · {a.venue || "Venue TBA"}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-primary">Latest Announcements</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/news">View all <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            </div>
            <div className="mt-4 space-y-3">
              {news.length === 0 && <p className="text-sm text-muted-foreground">No announcements yet.</p>}
              {news.map((n) => (
                <Link key={n.id} to="/news/$newsId" params={{ newsId: n.id }} className="block rounded-lg border border-border p-3 hover:border-primary/30">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{n.title}</p>
                    <Badge variant="secondary" className="shrink-0">{labelFor(NEWS_CATEGORIES, n.category)}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(n.publish_date)}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
