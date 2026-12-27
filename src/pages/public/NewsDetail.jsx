import { Link, notFound, useLoaderData } from "@/lib/router";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getNewsItem } from "@/lib/server-fns";
import { NEWS_CATEGORIES, labelFor, formatDate } from "@/lib/portal-data";

export async function newsDetailLoader({ params }) {
  const item = await getNewsItem({ data: { id: params.newsId } });
  if (!item) throw notFound();
  return item;
}

export default function NewsDetail() {
  const n = useLoaderData();
  return (
    <div>
      <section className="cosmic-band star-field">
        <div className="portal-container py-10 md:py-14">
          <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Back to News &amp; Announcements
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge className="bg-gold text-gold-foreground hover:bg-gold">{labelFor(NEWS_CATEGORIES, n.category)}</Badge>
            {n.is_pinned && <Badge variant="secondary">Pinned</Badge>}
            <span className="flex items-center gap-1.5 text-sm text-white/70">
              <CalendarDays className="h-4 w-4" /> {formatDate(n.publish_date)}
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">{n.title}</h1>
        </div>
      </section>

      <article className="portal-container max-w-4xl py-10 lg:py-14">
        {n.image && (
          <img src={n.image} alt={n.title} className="mb-8 aspect-[16/8] w-full rounded-2xl object-cover shadow-lg" />
        )}
        {n.summary && (
          <p className="mb-6 border-l-4 border-gold pl-4 font-heading text-lg font-medium leading-relaxed text-primary">
            {n.summary}
          </p>
        )}
        <div className="whitespace-pre-line text-base leading-relaxed text-foreground/85">
          {n.body || "More details will be shared shortly."}
        </div>
        <div className="mt-10 border-t border-border pt-6">
          <Button asChild variant="outline">
            <Link to="/news">View all announcements</Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
