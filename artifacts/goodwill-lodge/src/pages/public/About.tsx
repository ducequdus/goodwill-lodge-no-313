import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">About Goodwill Lodge</h1>
          <p className="text-xl text-muted-foreground">
            A legacy of brotherhood, charity, leadership, and service since 1947.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl mt-16 space-y-16">
        <section>
          <h2 className="font-serif text-3xl font-bold text-primary mb-6 border-b border-border pb-2">Our Mission</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Goodwill Lodge No. 313 is dedicated to the moral and spiritual uplift of our members and our community. We believe in the timeless principles of Freemasonry—Brotherly Love, Relief, and Truth. Through our actions, we strive to be a beacon of light in Ferris, Texas, fostering leadership and providing service to those in need.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-3xl font-bold text-primary mb-6 border-b border-border pb-2">Our Values</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-lg">
            <li className="bg-card border border-border p-6 rounded-lg">
              <strong className="text-primary block mb-2">Brotherhood</strong>
              <span className="text-muted-foreground text-base">Fostering deep, unbreakable bonds among our members, creating a lifelong support system.</span>
            </li>
            <li className="bg-card border border-border p-6 rounded-lg">
              <strong className="text-primary block mb-2">Charity</strong>
              <span className="text-muted-foreground text-base">Giving back to our community with open hearts and without expectation of return.</span>
            </li>
            <li className="bg-card border border-border p-6 rounded-lg">
              <strong className="text-primary block mb-2">Leadership</strong>
              <span className="text-muted-foreground text-base">Developing men of character to lead in their homes, workplaces, and civic institutions.</span>
            </li>
            <li className="bg-card border border-border p-6 rounded-lg">
              <strong className="text-primary block mb-2">Service</strong>
              <span className="text-muted-foreground text-base">Active participation in improving the lives of our neighbors in Ferris, Texas.</span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-3xl font-bold text-primary mb-6 border-b border-border pb-2">Our Jurisdiction</h2>
          <p className="text-lg leading-relaxed text-muted-foreground mb-6">
            Goodwill Lodge No. 313 operates under the proud jurisdiction of the Most Worshipful Prince Hall Grand Lodge of Texas. We adhere to the constitution, edicts, and ancient landmarks as preserved by our Grand Lodge, maintaining the unbroken lineage of Prince Hall Masonry in our great state.
          </p>
          <a href="https://www.mwphglotx.org/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
              Visit the MWPHGLTX Official Website
            </Button>
          </a>
        </section>
      </div>
    </div>
  );
}
