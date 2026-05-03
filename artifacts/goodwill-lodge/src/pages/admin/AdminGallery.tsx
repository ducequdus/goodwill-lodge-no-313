import { useState } from "react";
import {
  useListGalleryItems, useCreateGalleryItem, useUpdateGalleryItem, useDeleteGalleryItem,
  getListGalleryItemsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type GForm = {
  title: string; caption: string; description: string; mediaUrl: string;
  mediaType: string; category: string; itemDate: string;
  isFeatured: boolean; visibility: string; displayOrder: number;
};
const empty: GForm = { title: "", caption: "", description: "", mediaUrl: "", mediaType: "image", category: "", itemDate: "", isFeatured: false, visibility: "public", displayOrder: 0 };

export default function AdminGallery() {
  const { data: items, isLoading } = useListGalleryItems();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<GForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListGalleryItemsQueryKey() });

  const create = useCreateGalleryItem({ mutation: { onSuccess: () => { toast({ title: "Item added" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const update = useUpdateGalleryItem({ mutation: { onSuccess: () => { toast({ title: "Updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const del = useDeleteGalleryItem({ mutation: { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(i: any) {
    setEditing(i);
    setForm({ title: i.title, caption: i.caption || "", description: i.description || "", mediaUrl: i.mediaUrl, mediaType: i.mediaType, category: i.category || "", itemDate: i.itemDate || "", isFeatured: i.isFeatured, visibility: i.visibility, displayOrder: i.displayOrder });
    setOpen(true);
  }

  function handleSave() {
    const data = { ...form, displayOrder: Number(form.displayOrder) };
    if (editing) update.mutate({ id: editing.id, data });
    else create.mutate({ data });
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Gallery</h1>
          <p className="text-muted-foreground mt-1">Manage photos and media</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" />Add Item</Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="aspect-square rounded-lg" />)}</div>
      ) : !items?.length ? (
        <div className="text-center py-16 text-muted-foreground">No gallery items yet.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item: any) => (
            <div key={item.id} className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-primary/50 transition-colors">
              <div className="aspect-square">
                <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.visibility} {item.isFeatured ? "• Featured" : ""}</p>
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                <Button variant="default" size="icon" className="w-7 h-7 bg-background/90 text-foreground hover:bg-background" onClick={() => openEdit(item)}><Pencil className="w-3 h-3" /></Button>
                <Button variant="default" size="icon" className="w-7 h-7 bg-destructive/90 text-white hover:bg-destructive" onClick={() => setDeleting(item.id)}><Trash2 className="w-3 h-3" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit" : "Add"} Gallery Item</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            <div><Label>Media URL *</Label><Input value={form.mediaUrl} onChange={e => setForm(f => ({ ...f, mediaUrl: e.target.value }))} className="mt-1" placeholder="https://..." /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Media Type</Label>
                <Select value={form.mediaType} onValueChange={v => setForm(f => ({ ...f, mediaType: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Visibility</Label>
                <Select value={form.visibility} onValueChange={v => setForm(f => ({ ...f, visibility: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="members-only">Members Only</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Category</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="mt-1" placeholder="Events, Community..." /></div>
              <div><Label>Item Date</Label><Input type="date" value={form.itemDate} onChange={e => setForm(f => ({ ...f, itemDate: e.target.value }))} className="mt-1" /></div>
            </div>
            <div><Label>Caption</Label><Input value={form.caption} onChange={e => setForm(f => ({ ...f, caption: e.target.value }))} className="mt-1" /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1" rows={3} /></div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2"><Switch checked={form.isFeatured} onCheckedChange={v => setForm(f => ({ ...f, isFeatured: v }))} /><Label>Featured</Label></div>
              <div><Label>Display Order</Label><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: Number(e.target.value) }))} className="mt-1 w-24" /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={create.isPending || update.isPending}>{(create.isPending || update.isPending) ? "Saving..." : "Save"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleting !== null} onOpenChange={() => setDeleting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Gallery Item</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Delete this item permanently?</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && del.mutate({ id: deleting })} className="flex-1" disabled={del.isPending}>{del.isPending ? "Deleting..." : "Delete"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
