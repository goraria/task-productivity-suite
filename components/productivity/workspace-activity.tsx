"use client"
import { useWorkspace } from "@/providers/workspace"
import { platformMutation, usePlatformQuery } from "@/queries/platform"
import { Button } from "@gorth-com/primitive/custom/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@gorth-com/primitive/custom/tabs"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card"
import { DataTable } from "@gorth-com/primitive/custom/data-table"
import { useState } from "react"
interface Activity {
  id: string
  action: string
  outcome: string
  occurredAt: string
}
export function WorkspaceActivity() {
  const { currentWorkspace } = useWorkspace()
  const [error, setError] = useState("")
  const [deliveryPage, setDeliveryPage] = useState(0)
  const delivery = usePlatformQuery<{
    data: {
      id: string
      type: string
      attempts: number
      deliveredAt: string | null
      lastError: string | null
    }[]
    pagination: { hasMore: boolean }
  }>(
    `/task/workspace/${currentWorkspace?.id}/delivery`,
    { limit: 20, offset: deliveryPage * 20 },
    Boolean(currentWorkspace)
  )
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const query = usePlatformQuery<{
    data: Activity[]
    pagination: { hasMore: boolean }
  }>(
    `/task/workspace/${currentWorkspace?.id}/activity`,
    {
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    },
    Boolean(currentWorkspace)
  )
  return (
    <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        Workspace activity
      </h1>
      <Tabs defaultValue="activity" className="gap-4">
        <TabsList aria-label="Workspace activity">
          <TabsTrigger value="activity">Activity log</TabsTrigger>
          <TabsTrigger value="delivery">Platform delivery</TabsTrigger>
        </TabsList>
        <TabsContent value="activity" className="min-w-0">
          {!currentWorkspace && (
            <p className="mb-4 text-muted-foreground">
              Choose a workspace to view activity.
            </p>
          )}
          {query.isError && (
            <p role="alert">
              Activity is available to workspace managers when the activity
              service is online.
            </p>
          )}
          <DataTable<Activity>
            nav={{
              name: "Activity",
              description: "Workspace changes and their outcomes",
            }}
            columns={[
              { accessorKey: "action", header: "Action" },
              { accessorKey: "outcome", header: "Result" },
              { accessorKey: "occurredAt", header: "Time" },
            ]}
            data={query.data?.data ?? []}
            rowCount={
              pagination.pageIndex * pagination.pageSize +
              (query.data?.data.length ?? 0) +
              (query.data?.pagination.hasMore ? 1 : 0)
            }
            pagination={pagination}
            onPaginationChange={setPagination}
            loading={query.isLoading}
            getRowId={(row) => row.id}
            onReload={() => void query.refetch()}
          />
        </TabsContent>
        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Platform delivery</CardTitle>
              <CardDescription>
                Pending events retry automatically. Workspace managers can retry
                failed deliveries.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
              {delivery.isError && (
                <p role="status">
                  Delivery status is available to workspace managers.
                </p>
              )}
              {delivery.data?.data.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-3 border-b py-2 text-sm"
                >
                  <span>
                    {event.type} ·{" "}
                    {event.deliveredAt
                      ? "Delivered"
                      : event.attempts >= 20
                        ? "Needs attention"
                        : "Pending"}{" "}
                    · {event.attempts} attempts
                    {event.lastError && ` · ${event.lastError}`}
                  </span>
                  {!event.deliveredAt && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setError("")
                        void platformMutation(
                          `/task/workspace/${currentWorkspace!.id}/delivery/${event.id}/retry`,
                          {}
                        )
                          .then(() => delivery.refetch())
                          .catch((cause) =>
                            setError(
                              cause instanceof Error
                                ? cause.message
                                : "Retry failed"
                            )
                          )
                      }}
                    >
                      Retry
                    </Button>
                  )}
                </div>
              ))}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={deliveryPage === 0}
                  onClick={() => setDeliveryPage((value) => value - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={!delivery.data?.pagination.hasMore}
                  onClick={() => setDeliveryPage((value) => value + 1)}
                >
                  Next
                </Button>
                <Button variant="ghost" onClick={() => void delivery.refetch()}>
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
