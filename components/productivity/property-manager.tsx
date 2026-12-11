"use client"
import type { DatabaseProperty } from "@/lib/productivity"
import { DatabasePropertyForm } from "@/components/form/database-property"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card"

export function PropertyManager({
  workspaceId,
  databaseId,
  properties,
}: {
  workspaceId: string
  databaseId: string
  properties: DatabaseProperty[]
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Properties</CardTitle>
      </CardHeader>
      <CardContent>
        <DatabasePropertyForm key={databaseId} workspaceId={workspaceId} databaseId={databaseId} properties={properties} />
      </CardContent>
    </Card>
  )
}
