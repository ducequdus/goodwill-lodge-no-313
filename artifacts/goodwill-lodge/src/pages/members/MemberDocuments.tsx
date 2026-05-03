import { useListDocuments } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MemberDocuments() {
  const { data: documents, isLoading } = useListDocuments();

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Documents & Forms</h1>
        <p className="text-muted-foreground mt-1">Lodge documents, forms, and resources for members</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16" />)}</div>
      ) : !documents?.length ? (
        <div className="text-center py-20 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="font-serif text-xl">No documents available at this time.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc: any) => (
            <div key={doc.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary/40 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{doc.title}</h3>
                  {doc.description && <p className="text-sm text-muted-foreground mt-0.5">{doc.description}</p>}
                  {doc.category && <span className="text-xs text-muted-foreground">{doc.category}</span>}
                </div>
              </div>
              <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" download>
                <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground flex-shrink-0">
                  <Download className="w-4 h-4 mr-1" />Download
                </Button>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
