import { Button } from "@/components/ui/button";

export default function History() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">Lodge History</h1>
          <p className="text-xl text-muted-foreground">
            Since August 23, 1947, Goodwill Lodge No. 313 has been a steadfast presence in Ferris, Texas.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl mt-16 space-y-16">
        <section>
          <p className="text-lg leading-relaxed text-muted-foreground mb-8">
            The history of Goodwill Lodge No. 313 is woven into the fabric of Ferris, Texas. Founded by visionaries dedicated to the principles of Prince Hall Masonry, our lodge has stood as a beacon of hope, charity, and fraternal brotherhood for decades.
          </p>

          <div className="relative border-l-2 border-primary/30 pl-8 ml-4 space-y-12">
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">August 23, 1947</h3>
              <p className="text-muted-foreground">Goodwill Lodge No. 313 was officially established and chartered under the Most Worshipful Prince Hall Grand Lodge of Texas. The founding members laid the cornerstone of what would become a vital community institution.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">The Early Years</h3>
              <p className="text-muted-foreground">In its formative decades, the lodge focused on building membership and establishing its charitable efforts, providing relief to the sick and distressed within the local area.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">Community Pillars</h3>
              <p className="text-muted-foreground">As the lodge grew, so did its impact. Members of Goodwill Lodge No. 313 became prominent leaders in civil rights, education, and local government in Ferris and surrounding communities.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">Present Day</h3>
              <p className="text-muted-foreground">Today, we continue to uphold the rich traditions of our founders, embracing modern means of outreach while remaining anchored to our ancient landmarks.</p>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border p-8 rounded-lg text-center mt-12">
          <h2 className="font-serif text-2xl font-bold text-primary mb-4">Our Enduring Commitment</h2>
          <p className="text-muted-foreground mb-6">
            We honor our past by building a stronger future. We invite you to learn more about our Grand Lodge and the broader jurisdiction we proudly serve.
          </p>
          <a href="https://www.mwphglotx.org/" target="_blank" rel="noopener noreferrer">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Visit the MWPHGLTX Official Website
            </Button>
          </a>
        </section>
      </div>
    </div>
  );
}
