import type { AuthUser } from "@/modules/utils/interface";
import type { Channel } from "@/modules/utils/interface";
import type { VideoLayout } from "@/modules/utils/interface";
import type { VideoSize } from "@/modules/utils/interface";
import type { MetadataPosition } from "@/modules/utils/interface";


import type { ComponentProps } from "react"


export interface SsoExchangeResponse {
  user?: AuthUser | null
  sso_sub?: string
  email?: string
  access_token?: string
  refresh_token?: string
  id_token?: string
  gorth_app?: Record<string, unknown>
  error?: string
}

export interface SubscribeButtonProps {
  defaultSubscribed?: boolean
  isSubscribed?: boolean
  className?: string
  onSubscribedChange?: (subscribed: boolean) => void
  onNotificationChange?: (value: "all" | "personalized" | "none") => void
}

export interface VideoProps extends Omit<ComponentProps<"article">, "title"> {
  video?: Video
  channel?: Channel
  layout?: VideoLayout
  size?: VideoSize
  metadataPosition?: MetadataPosition
  contentClassName?: string
}

// =============================================================================
// =============================================================================
// =============================================================================

export interface Video {
  id?: string | undefined
  thumbnail: string
  title: string
  duration?: string
  publishedAt?: string
  description?: string
}

// =============================================================================

export interface ResourceCommentRecord {
  id: string
  parentId?: string | null
  content: string
  author: { id: string }
  createdAt: string
  updatedAt: string
  editedAt?: string | null
}
export interface ResourceSaveRecord {
  save: { metadata: Record<string, unknown>; createdAt: string }
  resource: { application: string; resourceType: string; resourceId: string }
}
