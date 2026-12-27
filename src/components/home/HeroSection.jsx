import { Link } from "@/lib/router";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, Telescope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ORG } from "@/lib/portal-data";

const HERO_VIDEO = "https://media.base44.com/videos/public/6b2bbb175e96a6819947aafd/131cb3867f3e9d474794b7f6d4dadb23_Cosmic_Hero_Video.mp4";
const HERO_POSTER = "https://media.base44.com/images/public/6b2bbb175e96a6819947aafd/3f901bc4a68bfb25f4a9f1185f7d3de3_generated_image.png";

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-[#0b0508]">
      {/* full-bleed background video */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={HERO_POSTER}
        aria-hidden="true"
      >
        <source src={HERO_VIDEO} type="video/mp4" />
      </video>

      {/* warm glow + stars */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_12%_0%,rgba(255,138,76,0.45),transparent_60%),radial-gradient(ellipse_60%_60%_at_85%_100%,rgba(255,90,40,0.3),transparent_60%)]" />
      <div className="hero-stars animate-twinkle-slow pointer-events-none absolute inset-0 opacity-50" />

      {/* readability overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

      <div className="portal-container relative flex min-h-[560px] flex-col justify-center pt-16 pb-28 sm:pt-20 sm:pb-32 lg:min-h-[660px] lg:pt-24 lg:pb-40">
        <div className="max-w-2xl lg:max-w-[56%]">
          <motion.p {...fadeUp(0)} className="text-lg text-white/85 sm:text-xl">
            Uttar Pradesh Amateur Astronomers Club
          </motion.p>
          <motion.h1
            {...fadeUp(0.1)}
            className="mt-2 font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Unveiling the Mysteries of Our Celestial Realm
          </motion.h1>
          <motion.p {...fadeUp(0.2)} className="mt-5 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
            Founded in 2007 in Lucknow, UPAAC brings the mesmerizing world of astronomy and astrophysics to rural
            people, students, researchers and the public.
          </motion.p>
          <motion.div {...fadeUp(0.3)} className="mt-8 flex flex-wrap items-center gap-4">
            <Button
              asChild
              size="lg"
              className="glow-gold rounded-full bg-gold px-8 text-gold-foreground transition-transform hover:-translate-y-0.5 hover:bg-gold/90"
            >
              <Link to="/about">Explore More</Link>
            </Button>
            <a
              href={ORG.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="Watch UPAAC on YouTube"
              className="glow-gold flex h-14 w-14 items-center justify-center rounded-full bg-gold text-gold-foreground transition-transform hover:scale-105 hover:bg-gold/90"
            >
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </a>
          </motion.div>
        </div>

        {/* info card */}
        <motion.div {...fadeUp(0.4)} className="mt-12 flex justify-start lg:absolute lg:bottom-24 lg:right-8 lg:mt-0">
          <Link
            to="/about"
            className="group flex items-center gap-4 rounded-full border border-white/15 bg-black/40 py-3 pl-5 pr-3 backdrop-blur-md transition-colors hover:bg-black/60"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-orange-500 to-red-700 text-white shadow-[0_0_20px_rgba(255,120,40,0.6)]">
              <Telescope className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[11px] uppercase tracking-wider text-white/55">Since 2007</span>
              <span className="block font-heading text-lg font-semibold text-gold">UPAAC</span>
              <span className="block text-[11px] text-white/60">Lucknow, Uttar Pradesh</span>
            </span>
            <span className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-gold group-hover:text-gold-foreground">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}