import { useState } from "react";
import {
  useListEvents, useCreateEvent, useUpdateEvent, useDeleteEvent,
  getListEventsQueryKey,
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

type EventForm = {
  title: string; category: string; eventDate: string; startTime: string; endTime: string;
  location: string; description: string; flyerUrl: string; registrationUrl: string;
  showRsvpButton: boolean; isFeatured: boolean; visibility: string; status: string;
};

const empty: EventForm = {
  title: "", category: "", eventDate: "", startTime: "", endTime: "",
  location: "", description: "", flyerUrl: "", registrationUrl: "",
  showRsvpButton: false, isFeatured: false, visibility: "public", status: "published",
};

export default function AdminEvents() {
  const { data: events, isLoading } = useListEvents();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<EventForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListEventsQueryKey() });

  const createEvent = useCreateEvent({ mutation: { onSuccess: () => { toast({ title: "Event created" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const updateEvent = useUpdateEvent({ mutation: { onSuccess: () => { toast({ title: "Event updated" }); invalidate(); setOpen(false); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });
  const deleteEvent = useDeleteEvent({ mutation: { onSuccess: () => { toast({ title: "Event deleted" }); invalidate(); setDeleting(null); }, onError: () => toast({ title: "Error", variant: "destructive" }) } });

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(e: any) {
    setEditing(e);
    setForm({
      title: e.title, category: e.category || "", eventDate: e.eventDate, startTime: e.startTime || "",
      endTime: e.endTime || "", location: e.location || "", description: e.description || "",
      flyerUrl: e.flyerUrl || "", registrationUrl: e.registrationUrl || "",
      showRsvpButton: e.showRsvpButton, isFeatured: e.isFeatured,
      visibility: e.visibility, status: e.status,
    });
    setOpen(true);
  }

  function handleSave() {
    if (editing) updateEvent.mutate({ id: editing.id, data: form });
    else createEvent.mutate({ data: form });
  }

  const visibilityColor = (v: string) => v === "public" ? "bg-primary/20 text-primary" : v === "members-only" ? "bg-yellow-500/20 text-yellow-600" : "bg-muted text-muted-foreground";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Events</h1>
          <p className="text-muted-foreground mt-1">Manage lodge events and meetings</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Event
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !events?.length ? (
        <div className="text-center py-16 text-muted-foreground">No events yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Visibility</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {events.map((e: any) => (
                <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{e.title}</td>
                  <td className="p-4 text-muted-foreground">{e.eventDate}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${visibilityColor(e.visibility)}`}>{e.visibility}</span></td>
                  <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground capitalize">{e.status}</span></td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(e.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif">{editing ? "Edit Event" : "Add Event"}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Category</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="mt-1" placeholder="Meeting, Event, Community..." /></div>
              <div><Label>Event Date *</Label><Input type="date" value={form.eventDate} onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))} className="mt-1" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Start Time</Label><Input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} className="mt-1" /></div>
              <div><Label>End Time</Label><Input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} className="mt-1" /></div>
            </div>
            <div><Label>Location</Label><Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="mt-1" /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1" rows={4} /></div>
            <div className="grid grid-cols-2 gap-4">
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
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Flyer URL</Label><Input value={form.flyerUrl} onChange={e => setForm(f => ({ ...f, flyerUrl: e.target.value }))} className="mt-1" /></div>
              <div><Label>Registration URL</Label><Input value={form.registrationUrl} onChange={e => setForm(f => ({ ...f, registrationUrl: e.target.value }))} className="mt-1" /></div>
            </div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.isFeatured} onCheckedChange={v => setForm(f => ({ ...f, isFeatured: v }))} /><Label>Featured</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.showRsvpButton} onCheckedChange={v => setForm(f => ({ ...f, showRsvpButton: v }))} /><Label>Show RSVP Button</Label></div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={createEvent.isPending || updateEvent.isPending}>
                {(createEvent.isPending || updateEvent.isPending) ? "Saving..." : "Save Event"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleting !== null} onOpenChange={() => setDeleting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Event</DialogTitle></DialogHeader>
          <p className="text-muted-foreground mt-2">Delete this event permanently?</p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleting(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && deleteEvent.mutate({ id: deleting })} className="flex-1" disabled={deleteEvent.isPending}>
              {deleteEvent.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
