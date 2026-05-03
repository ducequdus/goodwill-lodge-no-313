import { useState } from "react";
import { useListAiTemplates, useCreateAiLog } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function MemberAI() {
  const { user } = useAuth();
  const { data: templates, isLoading } = useListAiTemplates();
  const { toast } = useToast();
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  const createLog = useCreateAiLog({
    mutation: {
      onSuccess: () => {
        setPolicyAccepted(true);
        setShowPolicy(false);
        toast({ title: "Policy acknowledged" });
      },
    },
  });

  function handleAcceptPolicy() {
    createLog.mutate({
      data: {
        promptCategory: "policy_acknowledgment",
        promptText: "User acknowledged AI usage policy",
        confirmationStatus: "confirmed",
      },
    });
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
            <span className="text-primary font-bold text-sm">D</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary">Deuce AI Assistant</h1>
        </div>
        <p className="text-muted-foreground">Lodge AI assistant — Coming Soon</p>
      </div>

      <div className="bg-card border border-primary/30 rounded-xl p-8 text-center mb-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-6">
          <span className="font-serif text-3xl text-primary font-bold">D</span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-primary mb-3">Deuce AI — Coming Soon</h2>
        <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
          The Deuce AI assistant is being developed to support Goodwill Lodge members with lodge resources, educational content, and member services. Stay tuned for the official launch.
        </p>
      </div>

      {!policyAccepted && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 mb-6">
          <h3 className="font-semibold text-foreground mb-2">AI Usage Policy Required</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Before accessing Deuce AI features, you must acknowledge and accept the Lodge's AI Usage Policy.
          </p>
          <Button onClick={() => setShowPolicy(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
            Review & Accept Policy
          </Button>
        </div>
      )}

      {!isLoading && templates && templates.length > 0 && policyAccepted && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-serif text-lg font-bold text-foreground mb-4">Available Templates</h3>
          <div className="space-y-3">
            {templates.map((t: any) => (
              <div key={t.id} className="p-4 rounded-lg bg-muted/50 border border-border">
                <p className="font-medium text-sm text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.category}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={showPolicy} onOpenChange={setShowPolicy}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-serif">AI Usage Policy</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4 text-sm text-muted-foreground">
            <p>By using Deuce AI, you agree to the following:</p>
            <ul className="space-y-2">
              <li className="flex gap-2"><span className="text-primary">1.</span><span>All AI interactions are logged for lodge governance and transparency purposes.</span></li>
              <li className="flex gap-2"><span className="text-primary">2.</span><span>AI-generated content must be reviewed by an authorized officer before public use.</span></li>
              <li className="flex gap-2"><span className="text-primary">3.</span><span>You will not use AI to generate content that violates lodge values or Masonic principles.</span></li>
              <li className="flex gap-2"><span className="text-primary">4.</span><span>Your usage may be reviewed by lodge leadership as part of our governance process.</span></li>
              <li className="flex gap-2"><span className="text-primary">5.</span><span>Any misuse may result in restricted access or disciplinary action per lodge bylaws.</span></li>
            </ul>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setShowPolicy(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleAcceptPolicy} className="flex-1 bg-primary text-primary-foreground" disabled={createLog.isPending}>
              {createLog.isPending ? "Processing..." : "I Accept"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
