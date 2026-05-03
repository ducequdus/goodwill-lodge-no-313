import { useListAiTemplates } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";

const AI_MODULES = [
  { role: "super_admin", label: "Full Access", description: "Access to all Deuce AI modules including content drafting, event planning, communications, member management assistance, and administrative summaries." },
  { role: "lodge_admin", label: "Administrative Access", description: "Content drafting, communications, announcements, event summaries, and member inquiry responses." },
  { role: "secretary", label: "Secretary Module", description: "Draft correspondence, minutes templates, member communications, and meeting agenda assistance." },
  { role: "content_editor", label: "Content Module", description: "Draft public page content, event descriptions, outreach posts, and gallery captions." },
  { role: "member", label: "Member Module", description: "Browse AI-generated lodge resources, announcements, and educational content." },
];

export default function AdminAI() {
  const { data: templates, isLoading } = useListAiTemplates();
  const { user } = useAuth();

  const myModule = AI_MODULES.find(m => m.role === user?.role) || AI_MODULES[AI_MODULES.length - 1];

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
            <span className="text-primary font-bold text-sm">D</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary">Deuce AI Assistant</h1>
        </div>
        <p className="text-muted-foreground">Intelligent lodge management assistant — Coming Soon</p>
      </div>

      <div className="bg-card border border-primary/30 rounded-xl p-8 mb-8 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-6">
          <span className="font-serif text-3xl text-primary font-bold">D</span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-primary mb-3">Deuce AI — Coming Soon</h2>
        <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
          Deuce AI is an intelligent assistant designed specifically for Goodwill Lodge No. 313. It will help with content drafting, member communications, event planning, and lodge administration — all within our brotherhood's values and privacy standards.
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <h3 className="font-serif text-lg font-bold text-foreground mb-2">Your Access Level: {myModule.label}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">{myModule.description}</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <h3 className="font-serif text-lg font-bold text-foreground mb-4">All Module Access Levels</h3>
        <div className="space-y-3">
          {AI_MODULES.map((mod, i) => (
            <div key={i} className={`p-4 rounded-lg border ${mod.role === user?.role ? "border-primary/50 bg-primary/5" : "border-border bg-muted/30"}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-foreground">{mod.label}</span>
                <span className="text-xs text-muted-foreground">({mod.role.replace(/_/g, " ")})</span>
                {mod.role === user?.role && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full ml-auto">Your Level</span>}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{mod.description}</p>
            </div>
          ))}
        </div>
      </div>

      {!isLoading && templates && templates.length > 0 && (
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

      <div className="mt-8 p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
        <h3 className="font-semibold text-foreground mb-2">Policy Acknowledgment Required</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Upon launch, all Deuce AI usage will require acknowledgment of the Lodge's AI Usage Policy. All AI interactions are logged for transparency and accountability in accordance with lodge governance standards. AI-generated content must be reviewed and approved by authorized lodge officers before publication.
        </p>
      </div>
    </div>
  );
}
