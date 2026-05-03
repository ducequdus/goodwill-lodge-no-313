import { useState } from "react";
import {
  useListOfficers, useCreateOfficer, useUpdateOfficer, useDeleteOfficer,
  getListOfficersQueryKey,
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

type OfficerForm = {
  fullName: string; title: string; termYear: string; bio: string;
  photoUrl: string; contactEmail: string; isActive: boolean; isPublic: boolean; displayOrder: number;
};

const empty: OfficerForm = { fullName: "", title: "", termYear: "", bio: "", photoUrl: "", contactEmail: "", isActive: true, isPublic: true, displayOrder: 0 };

export default function AdminOfficers() {
  const { data: officers, isLoading } = useListOfficers();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<OfficerForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListOfficersQueryKey() });

  const createOfficer = useCreateOfficer({ mutation: { onSuccess: () => { toast({ title: "Officer created" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const updateOfficer = useUpdateOfficer({ mutation: { onSuccess: () => { toast({ title: "Officer updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const deleteOfficer = useDeleteOfficer({ mutation: { onSuccess: () => { toast({ title: "Officer deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(o: any) { setEditing(o); setForm({ fullName: o.fullName, title: o.title, termYear: o.termYear || "", bio: o.bio || "", photoUrl: o.photoUrl || "", contactEmail: o.contactEmail || "", isActive: o.isActive, isPublic: o.isPublic, displayOrder: o.displayOrder }); setOpen(true); }

  function handleSave() {
    const data = { ...form, displayOrder: Number(form.displayOrder) };
    if (editing) updateOfficer.mutate({ id: editing.id, data });
    else createOfficer.mutate({ data });
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Officers</h1>
          <p className="text-muted-foreground mt-1">Manage current lodge officers</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Officer
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !officers?.length ? (
        <div className="text-center py-16 text-muted-foreground">No officers yet. Click "Add Officer" to get started.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Term</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {officers.map((o: any) => (
                <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{o.fullName}</td>
                  <td className="p-4 text-muted-foreground">{o.title}</td>
                  <td className="p-4 text-muted-foreground">{o.termYear || "—"}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${o.isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {o.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(o)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(o.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">{editing ? "Edit Officer" : "Add Officer"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Full Name *</Label><Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} className="mt-1" /></div>
              <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Term Year</Label><Input value={form.termYear} onChange={e => setForm(f => ({ ...f, termYear: e.target.value }))} className="mt-1" placeholder="2026-2027" /></div>
              <div><Label>Display Order</Label><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: Number(e.target.value) }))} className="mt-1" /></div>
            </div>
            <div><Label>Contact Email</Label><Input type="email" value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} className="mt-1" /></div>
            <div><Label>Photo URL</Label><Input value={form.photoUrl} onChange={e => setForm(f => ({ ...f, photoUrl: e.target.value }))} className="mt-1" /></div>
            <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} className="mt-1" rows={3} /></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Switch checked={form.isActive} onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))} /><Label>Active</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isPublic} onCheckedChange={v => setForm(f => ({ ...f, isPublic: v }))} /><Label>Public</Label></div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" disabled={createOfficer.isPending || updateOfficer.isPending}>
                {(createOfficer.isPending || updateOfficer.isPending) ? "Saving..." : "Save Officer"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleting !== null} onOpenChange={() => setDeleting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Officer</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Are you sure you want to delete this officer? This cannot be undone.</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && deleteOfficer.mutate({ id: deleting })} className="flex-1" disabled={deleteOfficer.isPending}>
              {deleteOfficer.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
