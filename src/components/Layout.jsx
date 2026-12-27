import { useState } from "react";
import { Link, Outlet, useRouterState } from "@/lib/router";
import { Telescope, Menu, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { ORG } from "@/lib/portal-data";
import { useAuth } from "@/lib/AuthContext";
import { dashboardPathFor, roleLabel } from "@/lib/portalRoles";
import { cn } from "@/lib/utils";

// Public website call to action: a Subscribe button for visitors; signed-in users
// go straight to their role's dashboard.
function HeaderCta({ className = "", onNavigate }) {
  const { user } = useAuth();
  if (user) {
    return (
      <Link
        to={dashboardPathFor(user)}
        onClick={onNavigate}
        className={cn(
          "items-center gap-2 rounded-full border border-white/70 px-5 py-2 text-sm font-medium text-white transition-colors hover:border-gold hover:text-gold",
          className,
        )}
      >
        <ShieldCheck className="h-3.5 w-3.5" /> {roleLabel(user)} Dashboard
      </Link>
    );
  }
  return (
    <Link
      to="/contact"
      hash="subscribe"
      onClick={onNavigate}
      className={cn(
        "items-center justify-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-gold-foreground transition-colors hover:bg-gold/90",
        className,
      )}
    >
      Subscribe
    </Link>
  );
}

// Account entry: signed-in users go straight to their role's dashboard; everyone else signs in.
function AccountEntry({ className = "", onNavigate }) {
  const { user } = useAuth();
  const signedIn = Boolean(user);
  return (
    <Link
      to={signedIn ? dashboardPathFor(user) : "/login"}
      onClick={onNavigate}
      className={className}
    >
      <ShieldCheck className="h-3.5 w-3.5" /> {signedIn ? `${roleLabel(user)} Dashboard` : "Sign in"}
    </Link>
  );
}

const NAV = [
  { to: "/", label: "Home", exact: true },
  { to: "/about", label: "About" },
  { to: "/members", label: "Members" },
  { to: "/activities", label: "Activities" },
  { to: "/library", label: "Content Library" },
  { to: "/news", label: "News & Events" },
  { to: "/contact", label: "Contact" },
];

export function BrandMark({ logoUrl = "" }) {
  return (
    <Link to="/" className="flex items-center gap-3">
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt="UPAAC logo"
          fittingType="fit"
          className="h-10 w-10 shrink-0 rounded-full object-contain"
        />
      ) : (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/80">
          <Telescope className="h-5 w-5 text-gold" />
        </span>
      )}
      <span className="font-heading text-xl font-bold tracking-[0.2em] text-white">UPAAC</span>
    </Link>
  );
}

function NavLinks({ onNavigate, className = "" }) {
  return (
    <nav className={`flex items-center gap-1 ${className}`}>
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.exact }}
          className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-gold"
          activeProps={{ className: "!text-gold font-semibold" }}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export default function Layout({ settings }) {
  const [open, setOpen] = useState(false);
  const logoUrl = settings?.logo_url || "";
  const isHome = useRouterState({ select: (s) => s.location.pathname === "/" });
  return (
    <div className="flex min-h-screen flex-col">
      {/* Main header — transparent over the hero on the home page */}
      <header
        className={`top-0 z-40 w-full ${isHome ? "absolute inset-x-0 bg-transparent" : "sticky border-b border-border bg-background/85 backdrop-blur-md"}`}
      >
        <div className="portal-container flex h-[72px] items-center justify-between">
          <BrandMark logoUrl={logoUrl} />
          <NavLinks className="hidden lg:flex" />
          <div className="flex items-center gap-2">
            <AccountEntry className="hidden items-center gap-1.5 rounded-full border border-white/40 px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:border-gold hover:text-gold lg:inline-flex" />
            <HeaderCta className="hidden sm:inline-flex" />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-gold lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="mt-6 flex flex-col gap-2">
                  <BrandMark logoUrl={logoUrl} />
                  <div className="mt-4 flex flex-col gap-1">
                    {NAV.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground/80 hover:bg-accent"
                        activeProps={{ className: "bg-primary/5 !text-primary font-semibold" }}
                        activeOptions={{ exact: item.exact }}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <AccountEntry
                      onNavigate={() => setOpen(false)}
                      className="mt-3 flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-base font-medium text-foreground/80 hover:bg-accent"
                    />
                    <HeaderCta
                      onNavigate={() => setOpen(false)}
                      className="mt-2 flex w-full rounded-lg px-3 py-2.5 text-base"
                    />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="cosmic-band star-field text-white">
        <div className="portal-container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandMark light logoUrl={logoUrl} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              {ORG.tagline}. Preserving UPAAC's legacy and promoting astronomy and space science among
              students, instructors, researchers and the public.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {NAV.slice(1).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-gold">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Stakeholders</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link to="/library" className="hover:text-gold">Lectures &amp; Videos</Link></li>
              <li><Link to="/library" className="hover:text-gold">Study Material</Link></li>
              <li><Link to="/activities" className="hover:text-gold">Workshops &amp; Competitions</Link></li>
              <li><Link to="/news" className="hover:text-gold">Notices &amp; Announcements</Link></li>
              <li><Link to="/contact" hash="subscribe" className="hover:text-gold">Subscribe for Membership</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Reach Us</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {ORG.address}</li>
              <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {ORG.email}</li>
              <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {ORG.phone}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="portal-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/55 sm:flex-row">
            <p>© {new Date().getFullYear()} {ORG.longName}. All rights reserved.</p>
            <AccountEntry className="flex items-center gap-1.5 hover:text-gold" />
          </div>
        </div>
      </footer>
    </div>
  );
}