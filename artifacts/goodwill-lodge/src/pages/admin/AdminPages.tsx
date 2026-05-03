import { useState } from "react";
import { useGetPages, useUpdatePage, getGetPagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil } from "lucide-react";

export default function AdminPages() {
  const { data: pages, isLoading } = useGetPages();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ title: "", content: "", metaDescription: "" });

  const update = useUpdatePage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Page updated" });
        qc.invalidateQueries({ queryKey: getGetPagesQueryKey() });
        setEditing(null);
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    },
  });

  function openEdit(p: any) {
    setEditing(p);
    setForm({ title: p.title, content: p.content || "", metaDescription: p.metaDescription || "" });
  }

  function handleSave() {
    if (!editing) return;
    update.mutate({ slug: editing.slug, data: form });
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Pages</h1>
        <p className="text-muted-foreground mt-1">Edit content for managed pages</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}</div>
      ) : !pages?.length ? (
        <div className="text-center py-16 text-muted-foreground">No pages found. Pages are seeded automatically.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Slug</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Last Updated</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pages.map((p: any) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="p-4 font-medium text-foreground">{p.title}</td>
                  <td className="p-4 text-muted-foreground">/{p.slug}</td>
                  <td className="p-4 text-muted-foreground">{new Date(p.updatedAt).toLocaleDateString()}</td>
                  <td className="p-4"><Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif">Edit: {editing?.title}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            <div><Label>Meta Description</Label><Input value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} className="mt-1" /></div>
            <div><Label>Content</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="mt-1 font-mono text-xs" rows={16} /></div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={update.isPending}>{update.isPending ? "Saving..." : "Save Page"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
