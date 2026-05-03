import { useListEvents } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Calendar, MapPin, Clock } from "lucide-react";

export default function Events() {
  const { data: events, isLoading } = useListEvents({ publicOnly: true, upcoming: true });

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <div className="bg-muted py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="font-serif text-5xl font-bold text-primary mb-6">Upcoming Events</h1>
          <p className="text-xl text-muted-foreground">
            Join us in fellowship and community service.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl mt-16">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading Events...</div>
        ) : (
          <div className="space-y-8">
            {events?.map((event) => (
              <Card key={event.id} className="bg-card border-border flex flex-col md:flex-row overflow-hidden">
                {event.flyerUrl && (
                  <div className="md:w-1/3 min-h-[200px] relative bg-muted">
                    <img src={event.flyerUrl} alt={event.title} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                )}
                <div className={`flex-1 flex flex-col ${!event.flyerUrl ? 'w-full' : ''}`}>
                  <CardHeader>
                    {event.category && <p className="text-primary text-sm font-bold tracking-wider uppercase mb-2">{event.category}</p>}
                    <CardTitle className="font-serif text-3xl text-foreground">{event.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 flex-1">
                    <div className="flex flex-wrap gap-4 text-muted-foreground text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{format(new Date(event.eventDate), "MMMM d, yyyy")}</span>
                      </div>
                      {(event.startTime || event.endTime) && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{event.startTime} {event.endTime ? `- ${event.endTime}` : ''}</span>
                        </div>
                      )}
                      {event.location && (
                        <div className="flex items-center gap-2 w-full mt-2">
                          <MapPin className="w-4 h-4 text-primary shrink-0" />
                          <span>{event.location}</span>
                        </div>
                      )}
                    </div>
                    {event.description && <p className="text-muted-foreground mt-4">{event.description}</p>}
                  </CardContent>
                  <CardFooter className="bg-muted/50 border-t border-border mt-auto py-4">
                    {event.showRsvpButton && event.registrationUrl ? (
                      <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer">
                        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">RSVP / Register</Button>
                      </a>
                    ) : (
                      <span className="text-sm text-muted-foreground italic">Public Event</span>
                    )}
                  </CardFooter>
                </div>
              </Card>
            ))}
            {(!events || events.length === 0) && (
              <div className="text-center text-muted-foreground py-24 bg-card border border-border rounded-lg">
                <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <p className="text-lg">No upcoming public events scheduled.</p>
                <p className="text-sm mt-2">Please check back later.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
