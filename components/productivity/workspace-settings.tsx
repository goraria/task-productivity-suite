"use client"
import { WorkspaceSettingsForm } from "@/components/form/workspace-settings"
import { AutomationSettings } from "@/components/productivity/automation-settings"
import {
  MemberManagement,
  type WorkspaceDirectory,
} from "@/components/productivity/member-management"
import {
  WorkspaceError,
  WorkspaceLoading,
} from "@/components/productivity/workspace-state"
import { useWorkspace } from "@/providers/workspace"
import { usePlatformQuery } from "@/queries/platform"
import { Badge } from "@gorth-com/primitive/custom/badge"
import { Database, FileText, Users } from "@gorth-com/primitive/cores/lucide"
import { StatsBox } from "@gorth-com/primitive/element/stats-box"

export function WorkspaceSettings() {
  const { currentWorkspace, pageCount, databaseCount, isLoading, isError } =
    useWorkspace()
  const directory = usePlatformQuery<WorkspaceDirectory>(
    `/task/workspace/${currentWorkspace?.id}/directory`,
    undefined,
    Boolean(currentWorkspace)
  )
  if (isLoading) return <WorkspaceLoading />
  if (isError || !currentWorkspace) return <WorkspaceError />
  const canManage = directory.data?.data.canManage === true
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6 lg:p-10">
      <header className="flex flex-col items-start gap-2">
        <Badge variant="outline">Workspace administration</Badge>
        <h1 className="text-3xl font-semibold tracking-tight">
          Workspace settings
        </h1>
        <p className="text-sm text-muted-foreground">{currentWorkspace.name}</p>
      </header>
      <section
        aria-label="Workspace overview"
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatsBox
          title="Members"
          icon={Users}
          number={directory.data?.data.members.length ?? "—"}
        />
        <StatsBox title="Pages" icon={FileText} number={pageCount} />
        <StatsBox title="Databases" icon={Database} number={databaseCount} />
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <WorkspaceSettingsForm
          key={JSON.stringify([
            currentWorkspace.id,
            currentWorkspace.name,
            currentWorkspace.icon,
            Boolean(currentWorkspace.settings.allowGuests),
          ])}
          workspace={currentWorkspace}
          canManage={canManage}
        />
        <div className="flex min-w-0 flex-col gap-6">
          <MemberManagement />
          {canManage && <AutomationSettings />}
        </div>
      </div>
    </main>
  )
}
