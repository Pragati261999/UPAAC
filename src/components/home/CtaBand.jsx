import { Link } from "@/lib/router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/home/Reveal";

export default function CtaBand() {
  return (
    <section className="portal-container pb-20 pt-4">
      <Reveal>
        <div className="cosmic-band star-field relative overflow-hidden rounded-3xl px-6 py-16 text-center text-white md:py-20">
          <div className="animate-nebula pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
          <div
            className="animate-nebula pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-sky-500/25 blur-3xl"
            style={{ animationDelay: "-7s" }}
          />
          <span className="shooting-star animate-shooting-star left-[20%] top-[18%]" />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold">
              <Sparkles className="h-3.5 w-3.5" /> Stay in orbit
            </span>
            <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight md:text-4xl">
              Stay connected with UPAAC
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
              Subscribe for UPAAC membership and updates about events, workshops, lectures and astronomy programmes.
              Every request is reviewed by the Super Admin before the membership is activated.
            </p>
            <Button
              asChild
              size="lg"
              className="glow-gold mt-8 bg-gold text-gold-foreground transition-transform hover:-translate-y-0.5 hover:bg-gold/90"
            >
              <Link to="/contact" hash="subscribe">
                Subscribe <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}