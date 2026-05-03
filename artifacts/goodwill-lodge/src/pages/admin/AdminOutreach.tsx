import { useState } from "react";
import {
  useListOutreachPosts, useCreateOutreachPost, useUpdateOutreachPost, useDeleteOutreachPost,
  getListOutreachPostsQueryKey,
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

type OForm = { title: string; content: string; imageUrl: string; isFeatured: boolean; isPublished: boolean; };
const empty: OForm = { title: "", content: "", imageUrl: "", isFeatured: false, isPublished: false };

export default function AdminOutreach() {
  const { data: posts, isLoading } = useListOutreachPosts();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<OForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListOutreachPostsQueryKey() });

  const create = useCreateOutreachPost({ mutation: { onSuccess: () => { toast({ title: "Post created" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const update = useUpdateOutreachPost({ mutation: { onSuccess: () => { toast({ title: "Updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const del = useDeleteOutreachPost({ mutation: { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(p: any) { setEditing(p); setForm({ title: p.title, content: p.content, imageUrl: p.imageUrl || "", isFeatured: p.isFeatured, isPublished: p.isPublished }); setOpen(true); }
  function handleSave() {
    if (editing) update.mutate({ id: editing.id, data: form });
    else create.mutate({ data: form });
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Community Outreach</h1>
          <p className="text-muted-foreground mt-1">Manage outreach stories and initiatives</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" />New Post</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !posts?.length ? (
        <div className="text-center py-16 text-muted-foreground">No outreach posts yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Featured</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((p: any) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="p-4 font-medium text-foreground">{p.title}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${p.isFeatured ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>{p.isFeatured ? "Featured" : "Normal"}</span></td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${p.isPublished ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>{p.isPublished ? "Published" : "Draft"}</span></td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(p.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit" : "New"} Outreach Post</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            <div><Label>Content *</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="mt-1" rows={8} /></div>
            <div><Label>Image URL</Label><Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="mt-1" placeholder="https://..." /></div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.isPublished} onCheckedChange={v => setForm(f => ({ ...f, isPublished: v }))} /><Label>Published</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isFeatured} onCheckedChange={v => setForm(f => ({ ...f, isFeatured: v }))} /><Label>Featured</Label></div>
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
          <DialogHeader><DialogTitle>Delete Post</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Delete this outreach post permanently?</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && del.mutate({ id: deleting })} className="flex-1" disabled={del.isPending}>{del.isPending ? "Deleting..." : "Delete"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
