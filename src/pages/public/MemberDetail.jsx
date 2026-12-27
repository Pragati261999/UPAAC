import { Link, notFound, useLoaderData } from "@/lib/router";
import { ArrowLeft, Building2, Mail, MapPin, Award, BookOpen, Lightbulb, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMember } from "@/lib/server-fns";

export async function memberDetailLoader({ params }) {
  const member = await getMember({ data: { id: params.memberId } });
  if (!member) throw notFound();
  return member;
}

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "U";

function Block({ icon: Icon, title, children }) {
  if (!children) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/5 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-heading text-lg font-semibold text-primary">{title}</h2>
      </div>
      <div className="prose-portal mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{children}</div>
    </section>
  );
}

export default function MemberDetail() {
  const m = useLoaderData();
  return (
    <div>
      <section className="cosmic-band star-field">
        <div className="portal-container py-10 md:py-14">
          <Link to="/members" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Back to Member Directory
          </Link>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            {m.photo ? (
              <img src={m.photo} alt={m.full_name} className="h-28 w-28 rounded-2xl object-cover ring-4 ring-white/10" />
            ) : (
              <span className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-gold font-heading text-3xl font-bold text-gold-foreground ring-4 ring-white/10">
                {initials(m.full_name)}
              </span>
            )}
            <div className="text-white">
              <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">{m.full_name}</h1>
              <p className="mt-1 text-white/75">{m.designation}{m.institution ? ` · ${m.institution}` : ""}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {m.membership_type && <Badge className="bg-gold text-gold-foreground hover:bg-gold">{m.membership_type}</Badge>}
                {m.is_founder && <Badge variant="secondary">Founder Member</Badge>}
                {m.status && m.status !== "active" && <Badge variant="secondary" className="capitalize">{m.status}</Badge>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="portal-container grid gap-6 py-10 lg:grid-cols-3 lg:py-14">
        <div className="space-y-6 lg:col-span-2">
          <Block icon={BookOpen} title="Profile">{m.bio}</Block>
          <Block icon={Award} title="Experience">{m.experience}</Block>
          <Block icon={Award} title="Achievements">{m.achievements}</Block>
          <Block icon={Lightbulb} title="Contributions to Astronomy">{m.contributions}</Block>
        </div>
        <aside className="space-y-6">
          <Card>
            <CardContent className="space-y-4 p-6 text-sm">
              <h2 className="font-heading text-lg font-semibold text-primary">Member Details</h2>
              {m.membership_id && (
                <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Membership ID</p><p className="mt-0.5 font-medium">{m.membership_id}</p></div>
              )}
              {m.join_year && (
                <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-gold" /><span>Associated with UPAAC since {m.join_year}</span></div>
              )}
              {m.institution && (
                <div className="flex items-start gap-2"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{m.institution}</span></div>
              )}
              {(m.city || m.state) && (
                <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{[m.city, m.state].filter(Boolean).join(", ")}</span></div>
              )}
              {m.email && (
                <div className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><a href={`mailto:${m.email}`} className="break-all text-primary hover:underline">{m.email}</a></div>
              )}
            </CardContent>
          </Card>
          {m.research_areas?.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="font-heading text-lg font-semibold text-primary">Research Areas</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.research_areas.map((r) => (
                    <Badge key={r} variant="secondary">{r}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/members">View all members</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
