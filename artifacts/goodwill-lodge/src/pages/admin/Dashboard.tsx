import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Users, Calendar, MessageSquare, FileText, Clock, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { data, isLoading } = useGetDashboardSummary();

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of lodge activity and content</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Members", value: data?.totalMembers, icon: Users, href: "/admin/users" },
          { label: "Pending Approvals", value: data?.pendingMembers, icon: Clock, href: "/admin/users" },
          { label: "Upcoming Events", value: data?.upcomingEvents, icon: Calendar, href: "/admin/events" },
          { label: "New Inquiries", value: data?.newInquiries, icon: FileText, href: "/admin/inquiries" },
          { label: "New Messages", value: data?.newContactMessages, icon: MessageSquare, href: "/admin/messages" },
          { label: "Pending Drafts", value: data?.pendingDrafts, icon: BarChart3, href: "/admin/pages" },
        ].map((stat, i) => (
          <Link key={i} href={stat.href}>
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors cursor-pointer">
              {isLoading ? (
                <Skeleton className="h-16" />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <stat.icon className="h-4 w-4 text-primary" />
                  </div>
                  <p className="font-serif text-3xl font-bold text-foreground">{stat.value ?? 0}</p>
                </>
              )}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Inquiries */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-foreground">Recent Inquiries</h2>
            <Link href="/admin/inquiries" className="text-primary text-sm hover:underline">View all</Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}</div>
          ) : !data?.recentInquiries?.length ? (
            <p className="text-muted-foreground text-sm">No inquiries yet</p>
          ) : (
            <div className="space-y-3">
              {data.recentInquiries.map((inq: any) => (
                <Link key={inq.id} href="/admin/inquiries">
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors">
                    <div>
                      <p className="font-medium text-sm text-foreground">{inq.fullName}</p>
                      <p className="text-xs text-muted-foreground">{inq.city}, {inq.state}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${inq.status === "new" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {inq.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Events */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-foreground">Upcoming Events</h2>
            <Link href="/admin/events" className="text-primary text-sm hover:underline">View all</Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}</div>
          ) : !data?.upcomingEventsList?.length ? (
            <p className="text-muted-foreground text-sm">No upcoming events</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingEventsList.map((event: any) => (
                <Link key={event.id} href="/admin/events">
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors">
                    <div>
                      <p className="font-medium text-sm text-foreground">{event.title}</p>
                      <p className="text-xs text-muted-foreground">{event.eventDate}{event.location ? ` • ${event.location}` : ""}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground capitalize">{event.visibility}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Audit Logs */}
        <div className="bg-card border border-border rounded-xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-foreground">Recent Activity</h2>
            <Link href="/admin/audit-logs" className="text-primary text-sm hover:underline">Full log</Link>
          </div>
          {isLoading ? (
            <div className="space-y-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10" />)}</div>
          ) : !data?.recentAuditLogs?.length ? (
            <p className="text-muted-foreground text-sm">No activity recorded yet</p>
          ) : (
            <div className="space-y-2">
              {data.recentAuditLogs.map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-foreground capitalize">{log.action}</span>
                    <span className="text-muted-foreground">{log.entityType}</span>
                    {log.summary && <span className="text-muted-foreground truncate max-w-xs hidden md:block">{log.summary}</span>}
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
