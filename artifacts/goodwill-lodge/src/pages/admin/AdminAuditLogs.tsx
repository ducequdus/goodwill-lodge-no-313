import { useListAuditLogs } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAuditLogs() {
  const { data: logs, isLoading } = useListAuditLogs();

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">Full record of administrative actions</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
      ) : !logs?.length ? (
        <div className="text-center py-16 text-muted-foreground">No audit logs recorded yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-left p-4 font-medium text-muted-foreground">User</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Action</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Entity</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 text-muted-foreground whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="p-4 text-foreground">{log.userEmail || "—"}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                      log.action === "delete" ? "bg-destructive/20 text-destructive" :
                      log.action === "create" ? "bg-primary/20 text-primary" :
                      log.action === "login" ? "bg-blue-500/20 text-blue-600" :
                      "bg-muted text-muted-foreground"
                    }`}>{log.action}</span>
                  </td>
                  <td className="p-4 text-muted-foreground">{log.entityType}</td>
                  <td className="p-4 text-muted-foreground truncate max-w-xs">{log.summary || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
