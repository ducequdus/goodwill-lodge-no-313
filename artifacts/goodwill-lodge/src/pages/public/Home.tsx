import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import lodgeLogo from "@assets/att.oo3gbpGpDC_f1tQzFmfL7NA73ca7pmazH8PcISwZP1Y.png_1777793450581.jpeg";
import { useListPastMasters, useListGalleryItems } from "@workspace/api-client-react";

export default function Home() {
  const { data: pastMasters } = useListPastMasters({ featuredOnly: true });
  const { data: galleryItems } = useListGalleryItems({ featuredOnly: true });

  return (
    <div>
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1590059530665-27a3c31ff738')] bg-cover bg-center opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background"></div>
        
        <div className="container relative z-10 mx-auto px-4 text-center flex flex-col items-center">
          <img src={lodgeLogo} alt="Goodwill Lodge 313 Logo" className="w-32 h-32 md:w-48 md:h-48 object-contain mb-8" />
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-primary mb-4 tracking-wide">
            Goodwill Lodge No. 313
          </h1>
          <p className="text-xl md:text-2xl text-foreground font-light mb-2 max-w-2xl mx-auto">
            Prince Hall Affiliated Masons
          </p>
          <p className="text-muted-foreground tracking-widest uppercase text-sm mb-12">
            Established August 23, 1947 &bull; Ferris, Texas
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/about">
              <Button size="lg" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-8">
                Learn About Us
              </Button>
            </Link>
            <Link href="/events">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold px-8">
                View Events
              </Button>
            </Link>
            <Link href="/membership">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-border text-foreground hover:bg-accent hover:text-accent-foreground font-semibold px-8">
                Membership Inquiry
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary mb-6">Welcome to Our Historic Lodge</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-12">
            Built on the timeless pillars of brotherhood, charity, leadership, and service, Goodwill Lodge No. 313 has been a beacon of light in the Ferris community since 1947. We are proudly affiliated with the Most Worshipful Prince Hall Grand Lodge of Texas.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "About Us", href: "/about" },
              { label: "Lodge History", href: "/history" },
              { label: "Our Officers", href: "/officers" },
              { label: "Events", href: "/events" },
              { label: "Gallery", href: "/gallery" },
              { label: "Outreach", href: "/outreach" },
              { label: "Contact", href: "/contact" },
              { label: "Members", href: "/login" },
            ].map((link, i) => (
              <Link key={i} href={link.href} className="p-6 rounded-lg bg-background border border-border hover:border-primary hover:bg-muted transition-all text-foreground hover:text-primary font-medium flex items-center justify-center h-24">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
