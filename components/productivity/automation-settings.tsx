"use client"
import type { WorkspaceDirectory } from "@/components/productivity/member-management"
import { useWorkspace } from "@/providers/workspace"
import type { Automation } from "@/schemas/automation"
import { AutomationForm } from "@/components/form/automation"
import { usePlatformQuery } from "@/queries/platform"
import { useUpdateWorkspaceMutation } from "@/queries/productivity"
import { Button } from "@gorth-com/primitive/custom/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card"
import { useState } from "react"
export function AutomationSettings() {
  const { currentWorkspace } = useWorkspace()
  const directory = usePlatformQuery<WorkspaceDirectory>(
    `/task/workspace/${currentWorkspace?.id}/directory`,
    undefined,
    Boolean(currentWorkspace)
  )
  const [update, state] = useUpdateWorkspaceMutation()
  const [error, setError] = useState("")
  if (!currentWorkspace || !directory.data?.data.canManage) return null
  const rules = (currentWorkspace.settings.automations ?? []) as Automation[]
  const save = async (automations: Automation[]) => {
    setError("")
    try {
      await update({
        id: currentWorkspace.id,
        body: { settings: { ...currentWorkspace.settings, automations } },
      }).unwrap()
      return true
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save automation"
      )
      return false
    }
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Automations</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Run workspace rules when an issue is created or updated. Rules follow
          permissions and workflow transitions.
        </p>
        <AutomationForm
          members={directory.data.data.members.filter((member) => member.status === "active")}
          disabled={state.isLoading || rules.length >= 20}
          onAdd={(rule) => save([...rules, rule])}
        />
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3"
          >
            <span>
              {rule.name} · {rule.enabled ? "Enabled" : "Disabled"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  void save(
                    rules.map((item) =>
                      item.id === rule.id
                        ? { ...item, enabled: !item.enabled }
                        : item
                    )
                  )
                }
              >
                {rule.enabled ? "Disable" : "Enable"}
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  void save(rules.filter((item) => item.id !== rule.id))
                }
              >
                Remove
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
