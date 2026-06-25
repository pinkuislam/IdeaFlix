import { Badge } from "@/components/ui/badge";
import type { UsageLog } from "@/types/database";

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface UsageTableProps {
  logs: UsageLog[];
  emailByUserId: Map<string, string | null>;
}

export function UsageTable({ logs, emailByUserId }: UsageTableProps) {
  if (logs.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No usage logs found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[52rem] text-left text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-3 font-medium">When</th>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Action</th>
            <th className="px-4 py-3 font-medium">Stage</th>
            <th className="px-4 py-3 font-medium">Model</th>
            <th className="px-4 py-3 font-medium">Tokens</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {logs.map((log) => (
            <tr key={log.id}>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDate(log.created_at)}
              </td>
              <td className="px-4 py-3">
                {emailByUserId.get(log.user_id) ?? log.user_id.slice(0, 8)}
              </td>
              <td className="px-4 py-3">
                <Badge variant="outline">{log.action}</Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {log.stage ?? "—"}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {log.model ?? "—"}
              </td>
              <td className="px-4 py-3 tabular-nums">{log.tokens_used}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
