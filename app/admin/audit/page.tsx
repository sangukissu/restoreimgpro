import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, Panel, UserLink } from "@/components/admin/AdminUi"
import { Pager, parsePage } from "@/components/admin/Pager"
import { requireAdminPage } from "@/lib/admin/guard"
import { PAGE_SIZE, listAuditLog, usersById } from "@/lib/admin/data"
import { formatDate } from "@/lib/admin/format"

export default async function AdminAudit({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page: rawPage } = await searchParams
  const entries = await listAuditLog(parsePage(rawPage))
  const users = await usersById(entries.rows.map((a) => a.target_user_id))

  return (
    <div className="space-y-4">
      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Admin</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.total === 0 && <EmptyRow colSpan={5}>No admin actions recorded yet.</EmptyRow>}
            {entries.rows.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="whitespace-nowrap text-sm">{formatDate(a.created_at)}</TableCell>
                <TableCell className="text-sm">{a.actor_email}</TableCell>
                <TableCell className="font-mono text-xs">{a.action}</TableCell>
                <TableCell className="text-sm">
                  {a.target_user_id ? <UserLink id={a.target_user_id} email={users.get(a.target_user_id)?.email} /> : "—"}
                </TableCell>
                <TableCell className="max-w-md text-xs text-gray-500">{JSON.stringify(a.details)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
      <Pager basePath="/admin/audit" params={{}} page={entries.page} totalPages={entries.totalPages} total={entries.total} pageSize={PAGE_SIZE} noun="entries" />
    </div>
  )
}
