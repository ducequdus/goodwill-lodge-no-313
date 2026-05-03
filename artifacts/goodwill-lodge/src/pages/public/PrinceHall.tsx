import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function PrinceHall() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">About Prince Hall</h1>
          <p className="text-xl text-muted-foreground">
            The legacy of the founding father of Black Freemasonry in America.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl mt-16 space-y-16">
        <section>
          <p className="text-lg leading-relaxed text-muted-foreground mb-8">
            Prince Hall was an abolitionist, educator, and a prominent leader in the free black community in Boston. His legacy continues to thrive through the fraternity that bears his name.
          </p>

          <div className="relative border-l-2 border-primary/30 pl-8 ml-4 space-y-12">
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">1738</h3>
              <p className="text-muted-foreground">Prince Hall is believed to have been born around this time. Though details of his early life are scarce, his later achievements show he was a man of extraordinary intellect and character.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">1775</h3>
              <p className="text-muted-foreground">On March 6, Prince Hall and fourteen other free black men were made Master Masons in Irish Constitution Military Lodge No. 441, attached to the 38th Regiment of Foot, British Army Garrisoned at Castle William (now Fort Independence) Boston Harbor.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">1784</h3>
              <p className="text-muted-foreground">African Lodge No. 1 was granted a charter from the Grand Lodge of England (Moderns), arriving in 1787. Prince Hall became the first Worshipful Master.</p>
            </div>
            
            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">1807</h3>
              <p className="text-muted-foreground">Prince Hall passed away, leaving a legacy of advocacy for education and equal rights, as well as a thriving masonic fraternity.</p>
            </div>

            <div className="relative">
              <div className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-2">Today</h3>
              <p className="text-muted-foreground">Prince Hall Masonry encompasses thousands of lodges and members worldwide, united in their pursuit of moral excellence and service.</p>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border p-8 rounded-lg text-center mt-12">
          <h2 className="font-serif text-2xl font-bold text-primary mb-4">A Legacy of Excellence</h2>
          <p className="text-muted-foreground mb-6">
            We are honored to continue the work started by Prince Hall, upholding the tenets of Freemasonry while serving our community in Ferris, Texas.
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
