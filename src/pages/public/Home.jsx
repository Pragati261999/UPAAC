import { Link, useLoaderData } from "@/lib/router";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ActivityCard, LibraryCard } from "@/components/portal/Cards";
import HeroSection from "@/components/home/HeroSection";
import StatsBand from "@/components/home/StatsBand";
import AboutSection from "@/components/home/AboutSection";
import WhyChooseSection from "@/components/home/WhyChooseSection";
import AimServicesSection from "@/components/home/AimServicesSection";
import CtaBand from "@/components/home/CtaBand";
import Reveal from "@/components/home/Reveal";
import { getPortalHome } from "@/lib/server-fns";
import { NEWS_CATEGORIES, labelFor, formatDate } from "@/lib/portal-data";

export async function homeLoader() {
  return getPortalHome();
}

export default function Home() {
  const { counts, activities, library, news } = useLoaderData();

  return (
    <div>
      <HeroSection />
      <StatsBand counts={counts} />
      <AboutSection />
      <WhyChooseSection />
      <AimServicesSection />

      <section className="bg-card py-16 lg:py-20">
        <div className="portal-container">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">What's Happening</p>
                <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary">
                  Events, Workshops &amp; Competitions
                </h2>
              </div>
              <Button asChild variant="outline">
                <Link to="/activities">
                  View All Activities <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
          {activities.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">
              No upcoming activities are scheduled right now. Please check back soon.
            </p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {activities.map((a, i) => (
                <Reveal key={a.id} delay={i * 0.1} className="h-full">
                  <ActivityCard activity={a} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="portal-container grid gap-10 py-16 lg:grid-cols-5 lg:py-20">
        <div className="lg:col-span-3">
          <Reveal>
            <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Knowledge Hub</p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary">Content Library</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Lectures, educational videos, study material, photographs and historical archives — organised and
              available to stakeholders in digital form.
            </p>
          </Reveal>
          {library.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">Resources will be published here soon.</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {library.map((item, i) => (
                <Reveal key={item.id} delay={i * 0.1} className="h-full">
                  <LibraryCard item={item} />
                </Reveal>
              ))}
            </div>
          )}
          <Reveal delay={0.1}>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button asChild>
                <Link to="/library">
                  Open Content Library <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5" /> Restricted archives are available to registered users after sign-in.
              </span>
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-2">
          <Reveal delay={0.15}>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
              <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Newsroom</p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-primary">News &amp; Announcements</h2>
              <div className="mt-5 divide-y divide-border">
                {news.length === 0 && <p className="text-sm text-muted-foreground">No announcements yet.</p>}
                {news.map((n) => (
                  <Link key={n.id} to="/news/$newsId" params={{ newsId: n.id }} className="group block py-4 first:pt-0 last:pb-0">
                    <Badge variant="secondary" className="mb-2 text-[11px]">{labelFor(NEWS_CATEGORIES, n.category)}</Badge>
                    <p className="font-medium leading-snug text-foreground transition-colors group-hover:text-primary">{n.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.publish_date)}</p>
                  </Link>
                ))}
              </div>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link to="/news">All News &amp; Notices</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
