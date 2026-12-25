"use client"
import { DatePickerInput } from "@/components/shared/date-picker"
import { DependencyForm, IssueForm, SprintForm } from "@/components/form/work-management"
import type { WorkspaceDirectory } from "@/components/productivity/member-management"
import { useWorkspace } from "@/providers/workspace"
import { issueStatuses } from "@/schemas/work-management"
import { platformMutation, usePlatformQuery } from "@/queries/platform"
import {
  useCreateIssue,
  useIssues,
  useUpdateIssue,
  type Issue,
  type Sprint,
} from "@/queries/work-management"
import { Button } from "@gorth-com/primitive/custom/button"
import { DataTable } from "@gorth-com/primitive/custom/data-table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@gorth-com/primitive/custom/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@gorth-com/primitive/default/alert-dialog"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card"
import { Input } from "@gorth-com/primitive/default/input"
import Link from "next/link"
import { useState } from "react"

export function WorkManagement() {
  const { currentWorkspace } = useWorkspace()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const query = useIssues({
    workspaceId: currentWorkspace?.id ?? "",
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
    search,
    status: status || undefined,
  })
  const sprints = usePlatformQuery<{ data: Sprint[] }>(
    "/task/sprint",
    { workspaceId: currentWorkspace?.id ?? "" },
    Boolean(currentWorkspace)
  )
  const report = usePlatformQuery<{
    data: { status: string; issues: number; points: number }[]
  }>(
    "/task/report",
    { workspaceId: currentWorkspace?.id ?? "" },
    Boolean(currentWorkspace)
  )
  const directory = usePlatformQuery<WorkspaceDirectory>(
    `/task/workspace/${currentWorkspace?.id}/directory`,
    undefined,
    Boolean(currentWorkspace)
  )
  const [createIssue, createState] = useCreateIssue()
  const [updateIssue] = useUpdateIssue()
  const [selectedIssue, setSelectedIssue] = useState("")
  const [dependencyToRemove, setDependencyToRemove] = useState<string | null>(
    null
  )
  const dependencies = usePlatformQuery<{
    data: { dependsOnId: string; title: string; status: string }[]
  }>(
    `/task/issue/${selectedIssue}/dependency`,
    undefined,
    Boolean(selectedIssue)
  )
  const [error, setError] = useState("")
  const attempt = async (operation: () => Promise<unknown>) => {
    setError("")
    try {
      await operation()
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Operation failed")
      return false
    }
  }
  const change = (issue: Issue, value: Partial<Issue>) =>
    attempt(async () => {
      await updateIssue({
        id: issue.pageId,
        version: issue.version,
        ...value,
      }).unwrap()
      await report.refetch()
    })
  const columns = [
    { accessorKey: "number", header: "Issue" },
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }: { row: { original: Issue } }) => (
        <Link
          href={`/document/${row.original.pageId}`}
          className="font-medium hover:underline"
        >
          {row.original.title}
        </Link>
      ),
    },
    { accessorKey: "kind", header: "Type" },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }: { row: { original: Issue } }) => (
        <select
          aria-label={`Status of ${row.original.title}`}
          value={row.original.status}
          onChange={(event) =>
            void change(row.original, { status: event.target.value })
          }
          className="h-9 rounded-md border bg-background px-2"
        >
          {issueStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }: { row: { original: Issue } }) => (
        <select
          aria-label={`Priority of ${row.original.title}`}
          value={row.original.priority}
          onChange={(event) =>
            void change(row.original, { priority: event.target.value })
          }
          className="h-9 rounded-md border bg-background px-2"
        >
          {["low", "medium", "high", "urgent"].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      ),
    },
    {
      id: "assignee",
      header: "Assignee",
      cell: ({ row }: { row: { original: Issue } }) => (
        <select
          aria-label={`Assignee of ${row.original.title}`}
          value={row.original.assigneeId ?? ""}
          onChange={(event) =>
            void change(row.original, {
              assigneeId: event.target.value || null,
            })
          }
          className="h-9 rounded-md border bg-background px-2"
        >
          <option value="">Unassigned</option>
          {directory.data?.data.members
            .filter((member) => member.status === "active")
            .map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
        </select>
      ),
    },
    {
      id: "estimate",
      header: "Points",
      cell: ({ row }: { row: { original: Issue } }) => (
        <Input
          type="number"
          min={0}
          max={10000}
          aria-label={`Estimate of ${row.original.title}`}
          key={`${row.original.pageId}-${row.original.version}`}
          defaultValue={row.original.estimate ?? ""}
          onBlur={(event) => {
            const estimate =
              event.target.value === "" ? null : Number(event.target.value)
            if (estimate !== row.original.estimate)
              void change(row.original, { estimate })
          }}
          className="w-24"
        />
      ),
    },
    {
      id: "due",
      header: "Due",
      cell: ({ row }: { row: { original: Issue } }) => (
        <DatePickerInput
          aria-label={`Due date of ${row.original.title}`}
          key={`${row.original.pageId}-${row.original.version}`}
          value={row.original.dueAt?.slice(0, 10) ?? ""}
          onValueChange={(next) => {
            const dueAt = next
              ? new Date(`${next}T00:00:00Z`).toISOString()
              : null
            if (dueAt !== row.original.dueAt)
              void change(row.original, { dueAt })
          }}
          className="w-52"
        />
      ),
    },
    {
      id: "sprint",
      header: "Sprint",
      cell: ({ row }: { row: { original: Issue } }) => (
        <select
          aria-label={`Sprint of ${row.original.title}`}
          value={row.original.sprintId ?? ""}
          onChange={(event) =>
            void change(row.original, { sprintId: event.target.value || null })
          }
          className="h-9 rounded-md border bg-background px-2"
        >
          <option value="">Backlog</option>
          {sprints.data?.data
            .filter((item) => item.status !== "completed")
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
        </select>
      ),
    },
  ]
  if (!currentWorkspace)
    return <p className="p-6">Choose or create a workspace.</p>
  return (
    <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Work management
        </h1>
        <p className="text-sm text-muted-foreground">{currentWorkspace.name}</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {report.data?.data.map((item) => (
          <Card key={item.status}>
            <CardHeader>
              <CardTitle className="capitalize">
                {item.status.replaceAll("_", " ")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {item.issues} issues · {item.points} points
            </CardContent>
          </Card>
        ))}
      </div>
      {(error || query.isError) && (
        <p role="alert" className="text-sm text-destructive">
          {error || "Unable to load issues. Retry below."}
        </p>
      )}
      <Tabs defaultValue="issues" className="gap-4">
        <TabsList aria-label="Work management" className="max-w-full flex-wrap">
          <TabsTrigger value="issues">Issues</TabsTrigger>
          <TabsTrigger value="sprints">Sprints</TabsTrigger>
          <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
        </TabsList>
        <TabsContent value="issues" className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Create issue</CardTitle>
            </CardHeader>
            <CardContent>
              <IssueForm
                key={currentWorkspace.id}
                members={(directory.data?.data.members ?? []).filter((member) => member.status === "active")}
                pending={createState.isLoading}
                onCreate={(value) => attempt(async () => {
                  await createIssue({
                    workspaceId: currentWorkspace.id,
                    title: value.title,
                    kind: value.kind,
                    priority: value.priority,
                    assigneeId: value.assigneeId || null,
                  }).unwrap()
                  await report.refetch()
                })}
              />
            </CardContent>
          </Card>
          <div className="flex flex-wrap gap-2">
            <Input
              value={search}
              aria-label="Search issues"
              placeholder="Search issues…"
              onChange={(event) => {
                setSearch(event.target.value)
                setPagination((value) => ({ ...value, pageIndex: 0 }))
              }}
              className="max-w-sm"
            />
            <select
              aria-label="Filter issue status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value)
                setPagination((value) => ({ ...value, pageIndex: 0 }))
              }}
              className="h-9 rounded-md border bg-background px-3"
            >
              <option value="">All statuses</option>
              {issueStatuses.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>
          <DataTable<Issue>
            nav={{
              name: "Issues",
              description: "Backlog, workflow and sprint planning",
            }}
            columns={columns}
            data={query.data?.data ?? []}
            rowCount={query.data?.pagination.total ?? 0}
            pagination={pagination}
            onPaginationChange={setPagination}
            loading={query.isLoading}
            getRowId={(row) => row.pageId}
            onReload={() => void query.refetch()}
          />
        </TabsContent>
        <TabsContent value="sprints">
          <Card>
            <CardHeader>
              <CardTitle>Sprints</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <SprintForm key={currentWorkspace.id} onCreate={(value) => attempt(async () => {
                await platformMutation("/task/sprint", {
                  workspaceId: currentWorkspace.id,
                  name: value.name,
                  startsAt: value.startsAt || undefined,
                  endsAt: value.endsAt || undefined,
                })
                await sprints.refetch()
              })} />
              {sprints.data?.data.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <span>
                    {item.name} · {item.status}
                  </span>
                  {item.status !== "completed" && (
                    <Button
                      variant="outline"
                      onClick={() =>
                        void attempt(async () => {
                          await platformMutation(
                            `/task/sprint/${item.id}/transition`,
                            {
                              action:
                                item.status === "planned"
                                  ? "start"
                                  : "complete",
                            }
                          )
                          await sprints.refetch()
                          await query.refetch()
                        })
                      }
                    >
                      {item.status === "planned" ? "Start" : "Complete"}
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="dependencies">
          <Card>
            <CardHeader>
              <CardTitle>Dependencies</CardTitle>
            </CardHeader>
            <CardContent>
              <DependencyForm
                key={currentWorkspace.id}
                issues={query.data?.data ?? []}
                selectedIssue={selectedIssue}
                onSelectIssue={setSelectedIssue}
                onAdd={({ issueId, dependsOnId }) => attempt(async () => {
                  await platformMutation(`/task/issue/${issueId}/dependency`, { dependsOnId })
                  await dependencies.refetch()
                })}
              />
              {dependencies.data?.data.map((item) => (
                <div
                  key={item.dependsOnId}
                  className="mt-3 flex items-center justify-between gap-2 rounded-md border p-3 text-sm"
                >
                  <Link href={`/document/${item.dependsOnId}`}>
                    {item.title} · {item.status}
                  </Link>
                  <AlertDialog
                    open={dependencyToRemove === item.dependsOnId}
                    onOpenChange={(open) =>
                      setDependencyToRemove(open ? item.dependsOnId : null)
                    }
                  >
                    <AlertDialogTrigger render={<Button variant="outline" />}>
                      Remove dependency
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove dependency?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This issue will no longer depend on {item.title}.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={() => {
                            setDependencyToRemove(null)
                            void attempt(async () => {
                              await platformMutation(
                                `/task/issue/${selectedIssue}/dependency/${item.dependsOnId}`,
                                undefined,
                                "DELETE"
                              )
                              await dependencies.refetch()
                            })
                          }}
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
