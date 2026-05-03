import { useListOutreachPosts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Outreach() {
  const { data: posts, isLoading } = useListOutreachPosts({ publicOnly: true });
  const featured = posts?.filter(p => p.isFeatured);
  const regular = posts?.filter(p => !p.isFeatured);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-4">Serving Our Neighbors</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-6">Community Outreach</h1>
          <div className="w-24 h-1 bg-primary mx-auto mb-6"></div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Goodwill Lodge No. 313 is committed to strengthening our community through charity, education, and service.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-5xl">
        {isLoading ? (
          <div className="space-y-8">
            {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : !posts?.length ? (
          <div className="text-center py-24">
            <p className="font-serif text-2xl text-muted-foreground mb-4">Outreach stories coming soon.</p>
            <p className="text-muted-foreground">Check back to learn about our community initiatives.</p>
          </div>
        ) : (
          <>
            {featured && featured.length > 0 && (
              <div className="mb-16">
                <h2 className="font-serif text-2xl font-bold text-primary mb-8">Featured Initiatives</h2>
                <div className="space-y-8">
                  {featured.map(post => (
                    <article key={post.id} className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors">
                      <div className="flex flex-col md:flex-row">
                        {post.imageUrl && (
                          <div className="md:w-80 h-64 md:h-auto flex-shrink-0">
                            <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="p-8">
                          <Badge className="bg-primary text-primary-foreground mb-4">Featured Initiative</Badge>
                          <h3 className="font-serif text-2xl font-bold text-foreground mb-4">{post.title}</h3>
                          <p className="text-muted-foreground leading-relaxed line-clamp-4">{post.content}</p>
                          {post.publishedAt && (
                            <p className="text-sm text-muted-foreground mt-4">
                              {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {regular && regular.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-primary mb-8">Community Stories</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {regular.map(post => (
                    <article key={post.id} className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors">
                      {post.imageUrl && (
                        <div className="h-48">
                          <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="p-6">
                        <h3 className="font-serif text-xl font-bold text-foreground mb-3">{post.title}</h3>
                        <p className="text-muted-foreground leading-relaxed line-clamp-3">{post.content}</p>
                        {post.publishedAt && (
                          <p className="text-sm text-muted-foreground mt-4">
                            {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-20 p-12 bg-primary/5 border border-primary/20 rounded-xl text-center">
          <h2 className="font-serif text-2xl font-bold text-primary mb-4">Join Our Mission</h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Want to be a part of a brotherhood dedicated to uplifting our community? Learn more about membership in Goodwill Lodge No. 313.
          </p>
          <Link href="/membership">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Membership Inquiry</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
