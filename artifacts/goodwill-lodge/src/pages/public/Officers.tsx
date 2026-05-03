import { useListOfficers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Officers() {
  const { data: officers, isLoading } = useListOfficers({ publicOnly: true });

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">Current Officers</h1>
          <p className="text-xl text-muted-foreground">
            The dedicated brethren leading Goodwill Lodge No. 313.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl mt-16">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading Officers...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {officers?.map((officer) => (
              <Card key={officer.id} className="bg-card border-2 border-primary/20 hover:border-primary/50 transition-colors">
                <div className="aspect-[3/4] bg-muted relative p-2">
                  <div className="w-full h-full border border-primary/30 relative overflow-hidden">
                    {officer.photoUrl ? (
                      <img src={officer.photoUrl} alt={officer.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-secondary">
                        <span className="text-4xl text-muted-foreground/50 font-serif">GWL</span>
                      </div>
                    )}
                  </div>
                </div>
                <CardHeader className="text-center">
                  <CardTitle className="font-serif text-2xl text-foreground">{officer.fullName}</CardTitle>
                  <p className="text-primary font-bold tracking-wide uppercase text-sm mt-2">{officer.title}</p>
                </CardHeader>
                <CardContent className="text-center pb-6">
                  {officer.termYear && <p className="text-sm text-muted-foreground mb-2">Term: {officer.termYear}</p>}
                  {officer.bio && <p className="text-sm text-muted-foreground line-clamp-3">{officer.bio}</p>}
                </CardContent>
              </Card>
            ))}
            {(!officers || officers.length === 0) && (
              <div className="col-span-full text-center text-muted-foreground py-12">
                No officers listed at this time.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
