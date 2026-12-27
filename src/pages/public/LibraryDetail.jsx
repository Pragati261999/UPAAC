import { Link, notFound, useLoaderData } from "@/lib/router";
import { ArrowLeft, CalendarDays, User, Tag, Lock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import LibraryMedia from "@/components/portal/LibraryMedia";
import { getLibraryItem } from "@/lib/server-fns";
import { LIBRARY_CATEGORIES, labelFor, formatDate } from "@/lib/portal-data";
import { useAuth } from "@/lib/AuthContext";

export async function libraryDetailLoader({ params }) {
  const item = await getLibraryItem({ data: { id: params.itemId } });
  if (!item) throw notFound();
  return item;
}

export default function LibraryDetail() {
  const item = useLoaderData();
  const { navigateToLogin, isAuthenticated } = useAuth();

  return (
    <div>
      <section className="cosmic-band star-field">
        <div className="portal-container py-10 md:py-14">
          <Link to="/library" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Back to Content Library
          </Link>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge className="bg-gold text-gold-foreground hover:bg-gold">{labelFor(LIBRARY_CATEGORIES, item.category)}</Badge>
            {item.access === "restricted" && (
              <Badge variant="secondary"><Lock className="mr-1 h-3 w-3" /> Restricted</Badge>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">{item.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(item.publish_date)}</span>
            {item.author && <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> {item.author}</span>}
          </p>
        </div>
      </section>

      <div className="portal-container grid gap-6 py-10 lg:grid-cols-3 lg:py-14">
        <div className="space-y-6 lg:col-span-2">
          {item.locked ? (
            <Card className="border-gold/40">
              <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                  <Lock className="h-7 w-7" />
                </span>
                <h2 className="font-heading text-xl font-semibold text-primary">This resource is restricted</h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Sign in with your registered UPAAC portal account to access this resource. If you don't have an
                  account yet, subscribe for membership — the Super Admin approves each request.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button onClick={() => navigateToLogin()}>
                    <ShieldCheck className="mr-1.5 h-4 w-4" /> Sign in to access
                  </Button>
                  {!isAuthenticated && (
                    <Button asChild variant="outline">
                      <Link to="/contact" hash="subscribe">Subscribe for membership</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 font-heading text-xl font-semibold text-primary">Resource</h2>
              <LibraryMedia item={item} />
            </section>
          )}

          {item.description && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-xl font-semibold text-primary">Description</h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{item.description}</p>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardContent className="space-y-3 p-6 text-sm">
              <h2 className="font-heading text-lg font-semibold text-primary">Details</h2>
              <p><span className="text-muted-foreground">Category: </span>{labelFor(LIBRARY_CATEGORIES, item.category)}</p>
              {item.author && <p><span className="text-muted-foreground">Author: </span>{item.author}</p>}
              <p><span className="text-muted-foreground">Published: </span>{formatDate(item.publish_date)}</p>
              <p><span className="text-muted-foreground">Access: </span><span className="capitalize">{item.access}</span></p>
            </CardContent>
          </Card>
          {item.tags?.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-primary"><Tag className="h-4 w-4" /> Tags</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
                </div>
              </CardContent>
            </Card>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/library">Browse more resources</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
