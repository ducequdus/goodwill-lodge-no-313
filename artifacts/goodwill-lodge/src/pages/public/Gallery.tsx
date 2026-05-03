import { useState } from "react";
import { useListGalleryItems } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function Gallery() {
  const { data: items, isLoading } = useListGalleryItems({ publicOnly: true });
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");

  const categories = ["all", ...Array.from(new Set((items || []).map(i => i.category).filter(Boolean) as string[]))];
  const filtered = category === "all" ? items : items?.filter(i => i.category === category);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-4">Our Community</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-6">Photo Gallery</h1>
          <div className="w-24 h-1 bg-primary mx-auto"></div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={category === cat ? "default" : "outline"}
              onClick={() => setCategory(cat)}
              className={category === cat ? "bg-primary text-primary-foreground" : "border-primary text-primary hover:bg-primary hover:text-primary-foreground"}
            >
              {cat === "all" ? "All Photos" : cat}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-lg" />)}
          </div>
        ) : !filtered?.length ? (
          <div className="text-center py-24 text-muted-foreground">
            <p className="text-xl font-serif">No gallery items available at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(item => (
              <div
                key={item.id}
                className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer border border-border hover:border-primary transition-all"
                onClick={() => setSelected(item.mediaUrl)}
              >
                <img
                  src={item.mediaUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                  <p className="font-serif text-foreground font-semibold text-center text-sm">{item.title}</p>
                  {item.caption && <p className="text-muted-foreground text-xs text-center mt-1">{item.caption}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-background/95 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-foreground hover:text-primary"
            onClick={() => setSelected(null)}
          >
            <X className="h-6 w-6" />
          </Button>
          <img
            src={selected}
            alt="Gallery item"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
