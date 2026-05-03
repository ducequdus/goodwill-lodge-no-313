import { useState } from "react";
import {
  useListUsers, useCreateUser, useUpdateUser, useDeleteUser,
  getListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ROLES = ["super_admin","lodge_admin","worshipful_master","senior_warden","junior_warden","secretary","treasurer","officer","content_editor","member"];
const STATUSES = ["pending","active","inactive"];

type UserForm = {
  email: string; firstName: string; lastName: string; password: string;
  role: string; status: string; phone: string; city: string; state: string;
};
const empty: UserForm = { email: "", firstName: "", lastName: "", password: "", role: "member", status: "active", phone: "", city: "", state: "" };

export default function AdminUsers() {
  const { data: users, isLoading } = useListUsers();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<UserForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListUsersQueryKey() });

  const createUser = useCreateUser({ mutation: { onSuccess: () => { toast({ title: "User created" }); invalidate(); setOpen(false); }, onError: (e: any) => toast({ title: e?.response?.data?.error || "Error", variant: "destructive" }) } });
  const updateUser = useUpdateUser({ mutation: { onSuccess: () => { toast({ title: "User updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const deleteUser = useDeleteUser({ mutation: { onSuccess: () => { toast({ title: "User deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(u: any) {
    setEditing(u);
    setForm({ email: u.email, firstName: u.firstName, lastName: u.lastName, password: "", role: u.role, status: u.status, phone: u.phone || "", city: u.city || "", state: u.state || "" });
    setOpen(true);
  }

  function handleSave() {
    const { password, ...rest } = form;
    if (editing) {
      updateUser.mutate({ id: editing.id, data: rest });
    } else {
      if (!password) { toast({ title: "Password is required", variant: "destructive" }); return; }
      createUser.mutate({ data: form });
    }
  }

  const roleColor = (r: string) => ["super_admin","lodge_admin"].includes(r) ? "bg-primary/20 text-primary" : ["worshipful_master","senior_warden","junior_warden"].includes(r) ? "bg-yellow-500/20 text-yellow-600" : "bg-muted text-muted-foreground";
  const statusColor = (s: string) => s === "active" ? "bg-primary/20 text-primary" : s === "pending" ? "bg-yellow-500/20 text-yellow-600" : "bg-muted text-muted-foreground";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Members & Users</h1>
          <p className="text-muted-foreground mt-1">Manage user accounts, roles, and access</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add User
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}</div>
      ) : !users?.length ? (
        <div className="text-center py-16 text-muted-foreground">No users yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{u.firstName} {u.lastName}</td>
                  <td className="p-4 text-muted-foreground">{u.email}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${roleColor(u.role)}`}>{u.role.replace(/_/g, " ")}</span></td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColor(u.status)}`}>{u.status}</span></td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(u)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(u.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit User" : "Create User"}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>First Name *</Label><Input value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} className="mt-1" /></div>
              <div><Label>Last Name *</Label><Input value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} className="mt-1" /></div>
            </div>
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="mt-1" /></div>
            {!editing && <div><Label>Password *</Label><Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="mt-1" /></div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Role</Label>
                <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="mt-1" /></div>
              <div><Label>City</Label><Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="mt-1" /></div>
            </div>
            <div><Label>State</Label><Input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} className="mt-1" /></div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={createUser.isPending || updateUser.isPending}>
                {(createUser.isPending || updateUser.isPending) ? "Saving..." : "Save User"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleting !== null} onOpenChange={() => setDeleting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete User</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">This will permanently delete the user account. This cannot be undone.</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && deleteUser.mutate({ id: deleting })} className="flex-1" disabled={deleteUser.isPending}>
              {deleteUser.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
