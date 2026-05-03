import { useState } from "react";
import {
  useListPastMasters, useCreatePastMaster, useUpdatePastMaster, useDeletePastMaster,
  getListPastMastersQueryKey,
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

type PMForm = {
  fullName: string; yearsServed: string; bio: string; notableContribution: string;
  photoUrl: string; isInMemoriam: boolean; isFeatured: boolean; isPublished: boolean; displayOrder: number;
};
const empty: PMForm = { fullName: "", yearsServed: "", bio: "", notableContribution: "", photoUrl: "", isInMemoriam: false, isFeatured: false, isPublished: false, displayOrder: 0 };

export default function AdminPastMasters() {
  const { data: masters, isLoading } = useListPastMasters();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<PMForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListPastMastersQueryKey() });

  const create = useCreatePastMaster({ mutation: { onSuccess: () => { toast({ title: "Past Master added" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const update = useUpdatePastMaster({ mutation: { onSuccess: () => { toast({ title: "Updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const del = useDeletePastMaster({ mutation: { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(m: any) {
    setEditing(m);
    setForm({ fullName: m.fullName, yearsServed: m.yearsServed || "", bio: m.bio || "", notableContribution: m.notableContribution || "", photoUrl: m.photoUrl || "", isInMemoriam: m.isInMemoriam, isFeatured: m.isFeatured, isPublished: m.isPublished, displayOrder: m.displayOrder });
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
          <h1 className="font-serif text-3xl font-bold text-primary">Past Worshipful Masters</h1>
          <p className="text-muted-foreground mt-1">Manage the historical archive of Past Masters</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" />Add Past Master</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !masters?.length ? (
        <div className="text-center py-16 text-muted-foreground">No past masters added yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Years Served</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Flags</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {masters.map((m: any) => (
                <tr key={m.id} className="hover:bg-muted/30">
                  <td className="p-4 font-medium text-foreground">{m.fullName}</td>
                  <td className="p-4 text-muted-foreground">{m.yearsServed || "—"}</td>
                  <td className="p-4">
                    <div className="flex gap-1 flex-wrap">
                      {m.isInMemoriam && <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">In Memoriam</span>}
                      {m.isFeatured && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">Featured</span>}
                      {m.isPublished && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">Published</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(m)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(m.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit" : "Add"} Past Master</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Full Name *</Label><Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} className="mt-1" /></div>
              <div><Label>Years Served</Label><Input value={form.yearsServed} onChange={e => setForm(f => ({ ...f, yearsServed: e.target.value }))} className="mt-1" placeholder="1985–1986" /></div>
            </div>
            <div><Label>Notable Contribution</Label><Input value={form.notableContribution} onChange={e => setForm(f => ({ ...f, notableContribution: e.target.value }))} className="mt-1" /></div>
            <div><Label>Photo URL</Label><Input value={form.photoUrl} onChange={e => setForm(f => ({ ...f, photoUrl: e.target.value }))} className="mt-1" /></div>
            <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} className="mt-1" rows={4} /></div>
            <div><Label>Display Order</Label><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: Number(e.target.value) }))} className="mt-1" /></div>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.isPublished} onCheckedChange={v => setForm(f => ({ ...f, isPublished: v }))} /><Label>Published</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isFeatured} onCheckedChange={v => setForm(f => ({ ...f, isFeatured: v }))} /><Label>Featured</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isInMemoriam} onCheckedChange={v => setForm(f => ({ ...f, isInMemoriam: v }))} /><Label>In Memoriam</Label></div>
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
          <DialogHeader><DialogTitle>Delete Past Master</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Delete this record permanently?</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && del.mutate({ id: deleting })} className="flex-1" disabled={del.isPending}>{del.isPending ? "Deleting..." : "Delete"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
