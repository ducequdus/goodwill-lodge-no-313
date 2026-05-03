import { useAuth } from "@/lib/auth";
import { useListAnnouncements, useListEvents } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Bell, Calendar, FileText, User, BookOpen } from "lucide-react";

export default function MemberDashboard() {
  const { user } = useAuth();
  const { data: announcements, isLoading: loadingAnn } = useListAnnouncements({ publishedOnly: true });
  const { data: events, isLoading: loadingEvents } = useListEvents({ upcoming: true });

  const memberEvents = events?.filter((e: any) => e.visibility !== "private").slice(0, 5);
  const recentAnnouncements = announcements?.slice(0, 5);

  const quickLinks = [
    { label: "Announcements", href: "/members/announcements", icon: Bell },
    { label: "Upcoming Events", href: "/members/events", icon: Calendar },
    { label: "Documents", href: "/members/documents", icon: FileText },
    { label: "Deuce AI", href: "/members/ai", icon: BookOpen },
    { label: "My Profile", href: "/members/profile", icon: User },
  ];

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          Welcome, {user?.firstName}
        </h1>
        <p className="text-muted-foreground mt-1">
          {user?.role?.replace(/_/g, " ")} — Goodwill Lodge No. 313
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {quickLinks.map((link, i) => (
          <Link key={i} href={link.href}>
            <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors text-center cursor-pointer">
              <link.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">{link.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-foreground">Announcements</h2>
            <Link href="/members/announcements" className="text-primary text-sm hover:underline">View all</Link>
          </div>
          {loadingAnn ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
          ) : !recentAnnouncements?.length ? (
            <p className="text-muted-foreground text-sm">No announcements at this time.</p>
          ) : (
            <div className="space-y-4">
              {recentAnnouncements.map((a: any) => (
                <div key={a.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <h3 className="font-semibold text-sm text-foreground">{a.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                  {a.publishedAt && <p className="text-xs text-muted-foreground mt-1">{new Date(a.publishedAt).toLocaleDateString()}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-foreground">Upcoming Events</h2>
            <Link href="/members/events" className="text-primary text-sm hover:underline">View all</Link>
          </div>
          {loadingEvents ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
          ) : !memberEvents?.length ? (
            <p className="text-muted-foreground text-sm">No upcoming events scheduled.</p>
          ) : (
            <div className="space-y-4">
              {memberEvents.map((e: any) => (
                <div key={e.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm text-foreground">{e.title}</h3>
                    {e.visibility === "members-only" && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary whitespace-nowrap">Members Only</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{e.eventDate}{e.startTime ? ` at ${e.startTime}` : ""}</p>
                  {e.location && <p className="text-xs text-muted-foreground">{e.location}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
