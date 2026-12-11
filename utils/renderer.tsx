import { type PlaylistVisibility } from "@/components/primitive/playlist"
import { Lock, Globe, ListVideo } from "@gorth-com/primitive/cores/lucide"
import { cn } from "@gorth-com/primitive/cores/cn"

import {
  Music,
  Rocket,
  Newspaper,
  SportShoe,
  Table2,
  Columns3,
  CalendarDays,
  List,
  LayoutGrid,
  MoreHorizontal,
} from "@gorth-com/primitive/cores/lucide"
import { type DatabaseViewType } from "@/lib/productivity"

import { issueStatuses } from "@/schemas/work-management"
import {
  FileText,
  FolderKanban,
  Star,
  Users,
} from "@gorth-com/primitive/cores/lucide"

export const channelTabs = [
  { id: "home", label: "Home" },
  { id: "videos", label: "Videos" },
  { id: "shorts", label: "Shorts" },
  { id: "playlists", label: "Playlists" },
  { id: "community", label: "Community" },
  { id: "about", label: "About" },
]

export const exploreCategoryDetails = {
  music: {
    name: "Music",
    icon: Music,
    description: "Trending tracks, live sessions, and long-play playlists.",
    accent: "bg-amber-500/10 text-amber-600",
    featured: "Coding Session Beats - 24/7 Relaxing Lo-Fi Chill",
  },
  gaming: {
    name: "Gaming",
    icon: Rocket,
    description:
      "Gameplay, tournaments, reviews, and top clips from the gaming community.",
    accent: "bg-indigo-500/10 text-indigo-600",
    featured: "Next-Gen Engine Open World Gameplay walkthrough",
  },
  news: {
    name: "News",
    icon: Newspaper,
    description:
      "Tech updates, world news, and the stories everyone is talking about.",
    accent: "bg-emerald-500/10 text-emerald-600",
    featured: "Global Technology Summit 2026 Keynote & AI Releases",
  },
  sport: {
    name: "Sports",
    icon: SportShoe,
    description: "Highlights, match analysis, and the latest training content.",
    accent: "bg-rose-500/10 text-rose-600",
    featured: "Championship Finals Highlights - Epic last minute goals",
  },
}

export const exploreCategoryCards = [
  {
    slug: "music",
    name: "Music",
    description: "Trending tracks, live sessions, and long-play playlists.",
    icon: Music,
    featured: "Coding Session Beats - 24/7 Relaxing Lo-Fi Chill",
  },
  {
    slug: "gaming",
    name: "Gaming",
    description: "Gameplay, tournaments, reviews, and creator highlights.",
    icon: Rocket,
    featured: "Next-Gen Engine Open World Gameplay walkthrough",
  },
  {
    slug: "news",
    name: "News",
    description: "Tech updates, global events, and editorial explainers.",
    icon: Newspaper,
    featured: "Global Technology Summit 2026 Keynote & AI Releases",
  },
  {
    slug: "sport",
    name: "Sports",
    description: "Highlights, match analysis, and training content.",
    icon: SportShoe,
    featured: "Championship Finals Highlights - Epic last minute goals",
  },
]

export const databaseViewIcons = {
  table: Table2,
  board: Columns3,
  calendar: CalendarDays,
  list: List,
  gallery: LayoutGrid,
  timeline: MoreHorizontal,
} satisfies Record<DatabaseViewType, typeof Table2>

export function PlaylistVisibilityIcon({
  visibility,
  className,
}: {
  visibility: PlaylistVisibility
  className?: string
}) {
  if (visibility === "Private") {
    return <Lock className={cn("size-3.5", className)} />
  }

  if (visibility === "Public") {
    return <Globe className={cn("size-3.5", className)} />
  }

  return <ListVideo className={cn("size-3.5", className)} />
}

export function getAutomationChoices(
  action: string,
  members: readonly { id: string; name: string }[]
) {
  const statuses = issueStatuses.map((status) => ({ id: status, name: status }))
  return [
    {
      name: "event",
      label: "Trigger",
      items: [
        { id: "issue.created", name: "Issue created" },
        { id: "issue.updated", name: "Issue updated" },
      ],
    },
    { name: "from", label: "When status", items: statuses },
    {
      name: "action",
      label: "Action",
      items: [
        { id: "set_status", name: "Change status" },
        { id: "assign", name: "Assign member" },
      ],
    },
    {
      name: "target",
      label: "Action value",
      items:
        action === "set_status"
          ? statuses
          : [{ id: "", name: "Choose member" }, ...members],
    },
  ] as const
}

export function workspaceDashboardStats({
  pageCount,
  databaseCount,
  memberCount,
  favoriteCount,
}: {
  pageCount: number
  databaseCount: number
  memberCount: number
  favoriteCount: number
}) {
  return [
    { label: "Pages", value: pageCount, icon: FileText },
    { label: "Databases", value: databaseCount, icon: FolderKanban },
    { label: "Members", value: memberCount, icon: Users },
    { label: "Saved pages loaded", value: favoriteCount, icon: Star },
  ]
}
