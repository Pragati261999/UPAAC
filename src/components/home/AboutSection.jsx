import { Link } from "@/lib/router";
import { ArrowRight, CalendarDays, Sparkles, Telescope } from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/home/Reveal";

export default function AboutSection() {
  return (
    <section className="cosmic-band star-field relative overflow-hidden py-20 lg:py-28">
      {/* drifting nebula glows */}
      <div className="animate-nebula pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
      <div className="animate-nebula pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl [animation-delay:-6s]" />
      <div className="hero-stars animate-twinkle-slow pointer-events-none absolute inset-0 opacity-40" />

      <div className="portal-container relative grid items-center gap-14 lg:grid-cols-2">
        {/* Text */}
        <div>
          <Reveal>
            <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">About UPAAC</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-[2.6rem] lg:leading-tight">
              Welcome to <span className="text-gold">Uttar Pradesh Amateur Astronomers Club</span>
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-5 leading-relaxed text-white/75">
              <span className="mr-1 inline-flex translate-y-[-1px] items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-sm font-semibold text-gold">
                <CalendarDays className="h-3.5 w-3.5" /> Founded in 2007
              </span>
              — the Uttar Pradesh Amateur Astronomers Club (UPAAC) is dedicated to igniting a passion for astronomy
              among enthusiasts across Uttar Pradesh, India.
            </p>
            <p className="mt-4 leading-relaxed text-white/70">
              UPAAC brings together experienced astronomers, researchers, students and beginners to explore the wonders
              of the universe through stargazing, celestial observations, educational activities and astronomical
              discussions.
            </p>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="mt-8 rounded-2xl border border-white/10 bg-black/30 p-6 backdrop-blur-sm">
              <p className="flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-widest text-gold">
                <Sparkles className="h-4 w-4" /> Our Aim
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Our prime aim is to introduce rural communities and students, especially those with limited resources,
                to the fascinating world of Astronomy, Astrophysics and Space Science, providing opportunities to access
                basic and advanced astronomical knowledge.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.22}>
            <Button
              asChild
              size="lg"
              className="glow-gold mt-8 rounded-full bg-gold px-8 text-gold-foreground transition-transform hover:-translate-y-0.5 hover:bg-gold/90"
            >
              <Link to="/about">
                Read More <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </Reveal>
        </div>

        {/* Astronomy photograph */}
        <Reveal delay={0.15} className="relative">
          <div className="animate-glow absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-gold/30 via-orange-500/15 to-transparent blur-2xl" />
          <div className="animate-orbit-slow pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full border border-dashed border-gold/25" />
          <div className="overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-black/60">
            <img
              src="https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80"
              alt="The Milky Way stretching across the night sky"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-[1.2s] hover:scale-105"
            />
          </div>
          <div className="animate-float absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl border border-white/15 bg-[#12080a]/90 px-5 py-4 shadow-xl backdrop-blur">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-gold-foreground">
              <Telescope className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-semibold leading-snug text-white">Founded in 2007</p>
              <p className="mt-0.5 text-xs text-white/60">Lucknow, Uttar Pradesh</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}