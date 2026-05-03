import { useListEvents } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, MapPin, Clock } from "lucide-react";

export default function MemberEvents() {
  const { data: events, isLoading } = useListEvents({ upcoming: true });
  const memberEvents = events?.filter((e: any) => e.visibility !== "private" && e.status === "published");

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Upcoming Events</h1>
        <p className="text-muted-foreground mt-1">All events available to members</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32" />)}</div>
      ) : !memberEvents?.length ? (
        <div className="text-center py-20 text-muted-foreground">
          <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="font-serif text-xl">No upcoming events scheduled.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {memberEvents.map((e: any) => (
            <article key={e.id} className="bg-card border border-border rounded-xl p-6 hover:border-primary/40 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="font-serif text-xl font-bold text-foreground">{e.title}</h2>
                    {e.visibility === "members-only" && (
                      <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">Members Only</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><CalendarDays className="w-4 h-4" />{e.eventDate}</span>
                    {e.startTime && <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{e.startTime}{e.endTime ? ` – ${e.endTime}` : ""}</span>}
                    {e.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{e.location}</span>}
                  </div>
                  {e.description && <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{e.description}</p>}
                </div>
              </div>
              {e.registrationUrl && (
                <a href={e.registrationUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 text-primary text-sm hover:underline">
                  Register / RSVP
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
