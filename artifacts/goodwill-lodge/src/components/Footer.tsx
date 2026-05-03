import { Link } from "wouter";
import lodgeLogo from "@assets/att.oo3gbpGpDC_f1tQzFmfL7NA73ca7pmazH8PcISwZP1Y.png_1777793450581.jpeg";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <img src={lodgeLogo} alt="Goodwill Lodge 313" className="h-16 w-16 object-contain" />
            </Link>
            <h3 className="font-serif text-lg font-bold text-primary mb-2">Goodwill Lodge No. 313</h3>
            <p className="text-sm text-muted-foreground mb-1">Ferris, Texas</p>
            <p className="text-sm text-muted-foreground mb-4">Est. Aug 23, 1947</p>
            <a href="https://www.mwphglotx.org/" target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
              Visit MWPHGLTX Official Website
            </a>
          </div>
          
          <div>
            <h4 className="font-bold text-foreground mb-4">Navigation</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/history" className="hover:text-primary transition-colors">History</Link></li>
              <li><Link href="/officers" className="hover:text-primary transition-colors">Officers</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-foreground mb-4">More</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/events" className="hover:text-primary transition-colors">Events</Link></li>
              <li><Link href="/gallery" className="hover:text-primary transition-colors">Gallery</Link></li>
              <li><Link href="/outreach" className="hover:text-primary transition-colors">Community Outreach</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-foreground mb-4">Members</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/membership" className="hover:text-primary transition-colors">Membership Inquiry</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">Members Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Goodwill Lodge No. 313. All rights reserved.</p>
          <div className="flex gap-4">
            <span>Brotherhood</span>
            <span>&bull;</span>
            <span>Charity</span>
            <span>&bull;</span>
            <span>Leadership</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
