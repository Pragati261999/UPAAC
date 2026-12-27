import { Link } from "@/lib/router";
import { ArrowRight, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/home/Reveal";
import { ORG } from "@/lib/portal-data";

export default function AimServicesSection() {
  return (
    <section className="portal-container grid gap-10 py-16 lg:grid-cols-5 lg:py-20">
      <Reveal className="lg:col-span-3">
        <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Our Services</p>
        <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary md:text-4xl">
          What we offer
        </h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {ORG.services.map((s) => (
            <span key={s} className="rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground/80">
              {s}
            </span>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-6">
          <a href={ORG.youtube} target="_blank" rel="noreferrer">
            <Youtube className="mr-1.5 h-4 w-4 text-red-500" /> Visit our YouTube channel
          </a>
        </Button>
      </Reveal>

      <Reveal delay={0.12} className="lg:col-span-2">
        <div className="cosmic-band star-field h-full rounded-3xl p-7 text-white">
          <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">Get In Touch</p>
          <h3 className="mt-2 font-heading text-2xl font-bold">Visit us in Lucknow</h3>
          <ul className="mt-6 space-y-4 text-sm text-white/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{ORG.address}</span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={`mailto:${ORG.email}`} className="hover:text-gold">{ORG.email}</a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{ORG.contactPerson} · {ORG.phone}</span>
            </li>
          </ul>
          <Button asChild className="mt-7 bg-gold text-gold-foreground hover:bg-gold/90">
            <Link to="/contact">
              Contact UPAAC <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}