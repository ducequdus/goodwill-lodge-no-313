import { useState } from "react";
import {
  useListContactMessages, useUpdateContactMessage, useGetContactMessage,
  getListContactMessagesQueryKey, getGetContactMessageQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye } from "lucide-react";

const statusColor = (s: string) => s === "new" ? "bg-primary/20 text-primary" : s === "reviewed" ? "bg-yellow-500/20 text-yellow-600" : "bg-muted text-muted-foreground";

export default function AdminMessages() {
  const { data: messages, isLoading } = useListContactMessages();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");

  const { data: message } = useGetContactMessage(selectedId!, { query: { enabled: !!selectedId, queryKey: getGetContactMessageQueryKey(selectedId ?? 0) } });

  function openDetail(m: any) { setSelectedId(m.id); setNotes(m.internalNotes || ""); setStatus(m.status); }

  const updateMessage = useUpdateContactMessage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Message updated" });
        qc.invalidateQueries({ queryKey: getListContactMessagesQueryKey() });
        if (selectedId) qc.invalidateQueries({ queryKey: getGetContactMessageQueryKey(selectedId) });
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    },
  });

  function handleSave() {
    if (!selectedId) return;
    updateMessage.mutate({ id: selectedId, data: { status, internalNotes: notes } });
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Contact Messages</h1>
        <p className="text-muted-foreground mt-1">Messages received from the public contact form</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>
      ) : !messages?.length ? (
        <div className="text-center py-16 text-muted-foreground">No messages received yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Topic</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {messages.map((m: any) => (
                <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{m.name}</td>
                  <td className="p-4 text-muted-foreground">{m.email}</td>
                  <td className="p-4 text-muted-foreground">{m.topic || "—"}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColor(m.status)}`}>{m.status}</span></td>
                  <td className="p-4 text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</td>
                  <td className="p-4"><Button variant="ghost" size="icon" onClick={() => openDetail(m)}><Eye className="w-4 h-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={selectedId !== null} onOpenChange={() => setSelectedId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-serif">Message Details</DialogTitle></DialogHeader>
          {message && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">From:</span><p className="font-medium text-foreground mt-1">{message.name}</p></div>
                <div><span className="text-muted-foreground">Email:</span><p className="font-medium text-foreground mt-1">{message.email}</p></div>
                <div><span className="text-muted-foreground">Phone:</span><p className="font-medium text-foreground mt-1">{message.phone || "—"}</p></div>
                <div><span className="text-muted-foreground">Topic:</span><p className="font-medium text-foreground mt-1">{message.topic || "—"}</p></div>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Message:</span>
                <p className="mt-1 bg-muted p-3 rounded-lg text-foreground">{message.message}</p>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Internal Notes</Label>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="mt-1" rows={3} />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setSelectedId(null)} className="flex-1">Close</Button>
                <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={updateMessage.isPending}>
                  {updateMessage.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
