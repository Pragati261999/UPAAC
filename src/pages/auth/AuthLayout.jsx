import { Link } from "@/lib/router";
import { Telescope } from "lucide-react";

// Full-screen shell for the auth pages, in the portal's cosmic style.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="cosmic-band star-field relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <span className="shooting-star animate-shooting-star left-[12%] top-[18%]" aria-hidden="true" />
      <span className="shooting-star animate-shooting-star left-[70%] top-[24%]" style={{ animationDelay: "-4s" }} aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/80">
            <Telescope className="h-6 w-6 text-gold" />
          </span>
          <span className="font-heading text-2xl font-bold tracking-[0.2em] text-white">UPAAC</span>
        </Link>
        <div className="rounded-2xl border border-white/10 bg-background/95 p-7 shadow-2xl backdrop-blur">
          <h1 className="font-heading text-2xl font-bold text-primary">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 border-t border-border pt-4 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
