import { useListPastMasters } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PastMasters() {
  const { data: pastMasters, isLoading } = useListPastMasters();

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">Past Worshipful Masters</h1>
          <p className="text-xl text-muted-foreground">
            Honoring the leaders who have guided our lodge.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl mt-16">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading Past Masters...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pastMasters?.filter(pm => pm.isPublished).map((pm) => (
              <Card key={pm.id} className="bg-card border-border border relative overflow-hidden group hover:border-primary transition-colors">
                <div className="aspect-square bg-muted relative">
                  {pm.photoUrl ? (
                    <img src={pm.photoUrl} alt={pm.fullName} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary">
                      <span className="text-4xl text-muted-foreground/50 font-serif">PM</span>
                    </div>
                  )}
                  {pm.isInMemoriam && (
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="bg-background/80 text-foreground border-border backdrop-blur">In Memoriam</Badge>
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="font-serif text-xl text-primary">{pm.fullName}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono">{pm.yearsServed}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm line-clamp-3">{pm.bio || pm.notableContribution}</p>
                </CardContent>
              </Card>
            ))}
            {(!pastMasters || pastMasters.filter(pm => pm.isPublished).length === 0) && (
              <div className="col-span-full text-center text-muted-foreground py-12">
                No past masters published yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
