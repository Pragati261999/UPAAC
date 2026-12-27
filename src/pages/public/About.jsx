import { Link } from "@/lib/router";
import { Target, Users, GraduationCap, Telescope, FlaskConical, Globe2, ArrowRight, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PageHero from "@/components/portal/PageHero";
import { ORG } from "@/lib/portal-data";

const STAKEHOLDERS = [
  { icon: GraduationCap, title: "Students", text: "Lectures, olympiad resources, workshops and competitions to spark curiosity in astronomy." },
  { icon: Users, title: "Instructors", text: "Teaching material, training programmes and activity toolkits for classrooms and clubs." },
  { icon: FlaskConical, title: "Researchers", text: "A shared record of members' research, contributions and the history of UPAAC's scientific activities." },
  { icon: Telescope, title: "Public", text: "Events, public lectures, observing sessions and news about UPAAC's work across the country." },
];

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="About UPAAC"
        title="Uttar Pradesh Amateur Astronomers Club"
        description="Founded in 2007, UPAAC ignites a passion for astronomy among enthusiasts across Uttar Pradesh — and this portal brings together our members, activities, knowledge resources and announcements on one dedicated platform."
      >
        <span className="shooting-star animate-shooting-star left-[10%] top-[16%]" aria-hidden="true" />
        <span className="shooting-star animate-shooting-star left-[42%] top-[6%]" style={{ animationDelay: "-3s" }} aria-hidden="true" />
        <span className="shooting-star animate-shooting-star left-[66%] top-[38%]" style={{ animationDelay: "-6s" }} aria-hidden="true" />
      </PageHero>

      <section className="portal-container grid gap-10 py-14 lg:grid-cols-3 lg:py-16">
        <div className="lg:col-span-2">
          <p className="leading-relaxed text-muted-foreground">{ORG.about}</p>
          <h2 className="mt-8 font-heading text-2xl font-bold text-primary">Our Aim</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{ORG.aim}</p>
        </div>
        <aside>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-heading text-xl font-semibold text-primary">Our Services</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {ORG.services.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {s}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-5 w-full">
                <a href={ORG.youtube} target="_blank" rel="noreferrer">
                  <Youtube className="mr-1.5 h-4 w-4 text-red-500" /> YouTube channel
                </a>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </section>

      <section className="portal-container grid gap-10 pb-16 lg:grid-cols-3 lg:pb-20">
        <div className="lg:col-span-2">
          <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Primary Objectives</p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary">Why the portal exists</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {ORG.objectives.map((o, i) => (
              <div key={i} className="flex gap-4 rounded-xl border border-border bg-card p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-sm font-bold text-primary-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-foreground/85">{o}</p>
              </div>
            ))}
          </div>
        </div>
        <aside className="space-y-5">
          <Card className="overflow-hidden border-none bg-primary text-primary-foreground">
            <CardContent className="p-6">
              <Target className="h-7 w-7 text-gold" />
              <h3 className="mt-4 font-heading text-xl font-semibold">Our Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                Preserve the legacy of UPAAC since its inception, and promote astronomy and space science among
                students, instructors, researchers and the public through digital resources and nationwide outreach.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Globe2 className="h-7 w-7 text-gold" />
              <h3 className="mt-4 font-heading text-xl font-semibold text-primary">National Outreach</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Publicising UPAAC's activities and achievements at the national level, and encouraging the study of
                astronomy across institutions and communities.
              </p>
            </CardContent>
          </Card>
        </aside>
      </section>

      <section className="bg-card py-16 lg:py-20">
        <div className="portal-container">
          <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Stakeholders</p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary">Built for everyone in the ecosystem</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STAKEHOLDERS.map((s) => (
              <div key={s.title} className="rounded-2xl border border-border bg-background p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-primary">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cosmic-band star-field relative overflow-hidden">
        <span className="shooting-star animate-shooting-star left-[18%] top-[14%]" aria-hidden="true" />
        <span className="shooting-star animate-shooting-star left-[62%] top-[28%]" style={{ animationDelay: "-4.5s" }} aria-hidden="true" />
        <div className="portal-container relative flex flex-col items-center gap-6 py-14 text-center text-white md:flex-row md:justify-between md:text-left">
          <div>
            <h2 className="font-heading text-2xl font-bold md:text-3xl">Explore the portal</h2>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Browse the member directory, activities, content library and the latest announcements from UPAAC.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90">
              <Link to="/members">Member Directory <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white">
              <Link to="/library">Content Library</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
