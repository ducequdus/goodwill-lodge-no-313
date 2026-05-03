import { useState } from "react";
import {
  useListDocuments, useCreateDocument, useUpdateDocument, useDeleteDocument,
  getListDocumentsQueryKey,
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
import { Plus, Pencil, Trash2, FileText } from "lucide-react";

type DForm = { title: string; description: string; fileUrl: string; fileType: string; category: string; visibleToRoles: string; isArchived: boolean; };
const empty: DForm = { title: "", description: "", fileUrl: "", fileType: "", category: "", visibleToRoles: "member", isArchived: false };

export default function AdminDocuments() {
  const { data: documents, isLoading } = useListDocuments();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<DForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListDocumentsQueryKey() });

  const create = useCreateDocument({ mutation: { onSuccess: () => { toast({ title: "Document added" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const update = useUpdateDocument({ mutation: { onSuccess: () => { toast({ title: "Updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const del = useDeleteDocument({ mutation: { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(d: any) { setEditing(d); setForm({ title: d.title, description: d.description || "", fileUrl: d.fileUrl, fileType: d.fileType || "", category: d.category || "", visibleToRoles: d.visibleToRoles, isArchived: d.isArchived }); setOpen(true); }
  function handleSave() {
    if (editing) update.mutate({ id: editing.id, data: form });
    else create.mutate({ data: form });
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Documents</h1>
          <p className="text-muted-foreground mt-1">Manage member documents and forms</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" />Add Document</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !documents?.length ? (
        <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-4">
          <FileText className="w-12 h-12 opacity-30" />
          <p>No documents added yet.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Access</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {documents.map((d: any) => (
                <tr key={d.id} className="hover:bg-muted/30">
                  <td className="p-4 font-medium text-foreground">{d.title}</td>
                  <td className="p-4 text-muted-foreground">{d.category || "—"}</td>
                  <td className="p-4 text-muted-foreground">{d.visibleToRoles}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(d.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit" : "Add"} Document</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            <div><Label>File URL *</Label><Input value={form.fileUrl} onChange={e => setForm(f => ({ ...f, fileUrl: e.target.value }))} className="mt-1" placeholder="https://..." /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>File Type</Label><Input value={form.fileType} onChange={e => setForm(f => ({ ...f, fileType: e.target.value }))} className="mt-1" placeholder="PDF, DOCX..." /></div>
              <div><Label>Category</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="mt-1" /></div>
            </div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1" rows={3} /></div>
            <div><Label>Visible To Roles</Label><Input value={form.visibleToRoles} onChange={e => setForm(f => ({ ...f, visibleToRoles: e.target.value }))} className="mt-1" placeholder="member, officer, all..." /></div>
            <div className="flex items-center gap-2"><Switch checked={form.isArchived} onCheckedChange={v => setForm(f => ({ ...f, isArchived: v }))} /><Label>Archived</Label></div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={create.isPending || update.isPending}>{(create.isPending || update.isPending) ? "Saving..." : "Save"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleting !== null} onOpenChange={() => setDeleting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Document</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Delete this document permanently?</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && del.mutate({ id: deleting })} className="flex-1" disabled={del.isPending}>{del.isPending ? "Deleting..." : "Delete"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
