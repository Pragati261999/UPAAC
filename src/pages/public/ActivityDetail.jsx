import { Link, notFound, useLoaderData } from "@/lib/router";
import { ArrowLeft, CalendarDays, Clock, MapPin, ExternalLink, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getActivity } from "@/lib/server-fns";
import { ACTIVITY_TYPES, labelFor, formatDate } from "@/lib/portal-data";

export async function activityDetailLoader({ params }) {
  const activity = await getActivity({ data: { id: params.activityId } });
  if (!activity) throw notFound();
  return activity;
}

export default function ActivityDetail() {
  const a = useLoaderData();
  return (
    <div>
      <section className="relative overflow-hidden">
        {a.image ? (
          <img src={a.image} alt={a.title} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="cosmic-band star-field absolute inset-0" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/85 to-primary/50" />
        <div className="portal-container relative py-14 text-white md:py-20">
          <Link to="/activities" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Back to Activities
          </Link>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge className="bg-gold text-gold-foreground hover:bg-gold">{labelFor(ACTIVITY_TYPES, a.type)}</Badge>
            <Badge variant="secondary" className="capitalize">{a.status}</Badge>
            {a.mode && <Badge variant="secondary" className="capitalize">{a.mode}</Badge>}
          </div>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight md:text-5xl">{a.title}</h1>
          {a.summary && <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">{a.summary}</p>}
        </div>
      </section>

      <div className="portal-container grid gap-6 py-10 lg:grid-cols-3 lg:py-14">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-semibold text-primary">About this activity</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{a.description || a.summary || "Details will be announced soon."}</p>
          </section>
          {a.tags?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {a.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
            </div>
          )}
        </div>
        <aside className="space-y-6">
          <Card>
            <CardContent className="space-y-4 p-6 text-sm">
              <h2 className="font-heading text-lg font-semibold text-primary">Event Details</h2>
              <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{formatDate(a.start_date)}{a.end_date && a.end_date !== a.start_date ? ` – ${formatDate(a.end_date)}` : ""}</span></div>
              {a.time && <div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{a.time}</span></div>}
              {a.venue && <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{a.venue}</span></div>}
              {a.registration_url && a.status === "upcoming" && (
                <Button asChild className="mt-2 w-full">
                  <a href={a.registration_url} target="_blank" rel="noopener noreferrer">
                    Register / More Details <ExternalLink className="ml-1.5 h-4 w-4" />
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
          <Button asChild variant="outline" className="w-full">
            <Link to="/activities">View all activities</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
