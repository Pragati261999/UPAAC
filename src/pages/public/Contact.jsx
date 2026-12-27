import { Mail, Phone, MapPin, BellRing } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import PageHero from "@/components/portal/PageHero";
import ContactForm from "@/components/portal/ContactForm";
import SubscribeForm from "@/components/portal/SubscribeForm";
import { ORG } from "@/lib/portal-data";

export default function Contact() {
  return (
    <div>
      <PageHero
        eyebrow="Contact"
        title="Get in touch with UPAAC"
        description="Have a question, a proposal for a school astronomy club, or want to receive updates about UPAAC activities? Write to us or subscribe below."
      />

      <section className="portal-container grid gap-8 py-10 lg:grid-cols-3 lg:py-14">
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardContent className="p-6 md:p-8">
              <h2 className="font-heading text-2xl font-bold text-primary">Send us a message</h2>
              <p className="mt-1 text-sm text-muted-foreground">Your message goes directly to the UPAAC secretariat.</p>
              <div className="mt-6"><ContactForm /></div>
            </CardContent>
          </Card>

          <Card id="subscribe">
            <CardContent className="p-6 md:p-8">
              <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-primary">
                <BellRing className="h-6 w-6 text-gold" /> Subscribe for membership
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Submit your membership request with your name, email, phone number and membership type. Your membership
                becomes active only after the Super Admin approves it.
              </p>
              <div className="mt-6"><SubscribeForm /></div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="cosmic-band star-field border-none text-white">
            <CardContent className="space-y-5 p-6">
              <h2 className="font-heading text-xl font-semibold">UPAAC Secretariat</h2>
              <div className="flex items-start gap-3 text-sm text-white/80">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" /> {ORG.address}
              </div>
              <div className="flex items-start gap-3 text-sm text-white/80">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <a href={`mailto:${ORG.email}`} className="hover:text-gold">{ORG.email}</a>
              </div>
              <div className="flex items-start gap-3 text-sm text-white/80">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <span>
                  {ORG.contactPerson}
                  <br />
                  <a href={`tel:${ORG.phone.replace(/\s+/g, "")}`} className="hover:text-gold">{ORG.phone}</a>
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-sm leading-relaxed text-muted-foreground">
              <h2 className="font-heading text-lg font-semibold text-primary">Who should subscribe?</h2>
              <p className="mt-2">
                Students, instructors, researchers, amateur astronomers, institutions and members of the public who
                would like to join UPAAC or stay informed about its astronomy and space science activities. Every
                request is reviewed by the Super Admin before the membership is activated.
              </p>
            </CardContent>
          </Card>
        </aside>
      </section>
    </div>
  );
}
