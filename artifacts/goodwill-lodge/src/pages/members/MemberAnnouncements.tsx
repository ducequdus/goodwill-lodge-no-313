import { useListAnnouncements } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function MemberAnnouncements() {
  const { data: announcements, isLoading } = useListAnnouncements({ publishedOnly: true });

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Announcements</h1>
        <p className="text-muted-foreground mt-1">Lodge news and updates for members</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}</div>
      ) : !announcements?.length ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="font-serif text-xl">No announcements at this time.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {announcements.map((a: any) => (
            <article key={a.id} className="bg-card border border-border rounded-xl p-6 hover:border-primary/40 transition-colors">
              <h2 className="font-serif text-xl font-bold text-foreground mb-3">{a.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{a.content}</p>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                {a.publishedAt && (
                  <span className="text-xs text-muted-foreground">
                    {new Date(a.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </span>
                )}
                {a.visibleToRoles !== "all" && (
                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                    {a.visibleToRoles}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
