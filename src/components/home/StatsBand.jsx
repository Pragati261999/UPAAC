import { Users, CalendarDays, Library, GraduationCap } from "lucide-react";
import Reveal from "@/components/home/Reveal";
import CountUp from "@/components/home/CountUp";

export default function StatsBand({ counts }) {
  const stats = [
    { icon: Users, value: counts.members, label: "Active members" },
    { icon: CalendarDays, value: counts.activities, label: "Activities archived" },
    { icon: Library, value: counts.library, label: "Library resources" },
    { icon: GraduationCap, value: "2007", label: "Serving astronomy since" },
  ];

  return (
    <section className="portal-container relative z-10 -mt-14">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-2xl shadow-primary/15 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} y={16} className="bg-card">
            <div className="flex h-full items-center gap-4 p-5 sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold/25 to-gold/5 text-gold ring-1 ring-gold/30">
                <s.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  <CountUp value={s.value} />
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}