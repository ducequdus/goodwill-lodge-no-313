import { useState } from "react";
import {
  useListInquiries, useUpdateInquiry, useGetInquiry,
  getListInquiriesQueryKey, getGetInquiryQueryKey,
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

const statusColor = (s: string) => s === "new" ? "bg-primary/20 text-primary" : s === "reviewed" ? "bg-yellow-500/20 text-yellow-600" : s === "contacted" ? "bg-blue-500/20 text-blue-600" : "bg-muted text-muted-foreground";

export default function AdminInquiries() {
  const { data: inquiries, isLoading } = useListInquiries();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");

  const { data: inquiry } = useGetInquiry(selectedId!, { query: { enabled: !!selectedId, queryKey: getGetInquiryQueryKey(selectedId ?? 0) } });

  function openDetail(inq: any) {
    setSelectedId(inq.id);
    setNotes(inq.internalNotes || "");
    setStatus(inq.status);
  }

  const updateInquiry = useUpdateInquiry({
    mutation: {
      onSuccess: () => {
        toast({ title: "Inquiry updated" });
        qc.invalidateQueries({ queryKey: getListInquiriesQueryKey() });
        if (selectedId) qc.invalidateQueries({ queryKey: getGetInquiryQueryKey(selectedId) });
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    },
  });

  function handleSave() {
    if (!selectedId) return;
    updateInquiry.mutate({ id: selectedId, data: { status, internalNotes: notes } });
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Membership Inquiries</h1>
        <p className="text-muted-foreground mt-1">Review and manage membership interest submissions</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}</div>
      ) : !inquiries?.length ? (
        <div className="text-center py-16 text-muted-foreground">No inquiries received yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Location</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inquiries.map((inq: any) => (
                <tr key={inq.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{inq.fullName}</td>
                  <td className="p-4 text-muted-foreground">{inq.email}</td>
                  <td className="p-4 text-muted-foreground">{[inq.city, inq.state].filter(Boolean).join(", ") || "—"}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColor(inq.status)}`}>{inq.status}</span></td>
                  <td className="p-4 text-muted-foreground">{new Date(inq.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <Button variant="ghost" size="icon" onClick={() => openDetail(inq)}><Eye className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={selectedId !== null} onOpenChange={() => setSelectedId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-serif">Inquiry Details</DialogTitle></DialogHeader>
          {inquiry && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Name:</span><p className="font-medium text-foreground mt-1">{inquiry.fullName}</p></div>
                <div><span className="text-muted-foreground">Email:</span><p className="font-medium text-foreground mt-1">{inquiry.email}</p></div>
                <div><span className="text-muted-foreground">Phone:</span><p className="font-medium text-foreground mt-1">{inquiry.phone || "—"}</p></div>
                <div><span className="text-muted-foreground">Location:</span><p className="font-medium text-foreground mt-1">{[inquiry.city, inquiry.state].filter(Boolean).join(", ") || "—"}</p></div>
                <div><span className="text-muted-foreground">Heard about us:</span><p className="font-medium text-foreground mt-1">{inquiry.heardAboutUs || "—"}</p></div>
                <div><span className="text-muted-foreground">Date:</span><p className="font-medium text-foreground mt-1">{new Date(inquiry.createdAt).toLocaleDateString()}</p></div>
              </div>
              {inquiry.message && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Message:</span>
                  <p className="font-medium text-foreground mt-1 bg-muted p-3 rounded-lg">{inquiry.message}</p>
                </div>
              )}
              <div>
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Internal Notes</Label>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="mt-1" rows={3} placeholder="Internal notes..." />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setSelectedId(null)} className="flex-1">Close</Button>
                <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground" disabled={updateInquiry.isPending}>
                  {updateInquiry.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
