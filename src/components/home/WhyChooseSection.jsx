import { Award, Landmark, Clock, Telescope, ShieldCheck, Users } from "lucide-react";
import Reveal from "@/components/home/Reveal";
import { ORG } from "@/lib/portal-data";

const ICONS = [Award, Landmark, Clock, Telescope, ShieldCheck, Users];

export default function WhyChooseSection() {
  return (
    <section className="bg-card py-16 lg:py-20">
      <div className="portal-container">
        <Reveal>
          <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Why UPAAC</p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary md:text-4xl">Why Choose UPAAC?</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORG.whyChoose.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={item} delay={i * 0.06} className="h-full">
                <div className="flex h-full items-start gap-4 rounded-2xl border border-border bg-background p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold/25 to-gold/5 text-gold ring-1 ring-gold/30">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="pt-2 font-heading text-base font-semibold leading-snug text-primary">{item}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}