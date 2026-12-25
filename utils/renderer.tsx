import type { ColumnId, TaskTeam, TaskInsightLabel, TaskPriority } from "@/features/kanban/components/types"
import {
  type LucideIcon, HelpCircle, Circle, Timer, CircleCheck, CircleOff,
  ArrowDown, ArrowRight, ArrowUp, CircleDashed, CircleDot, CircleEllipsis,
  Flame, Minus, ChevronUp, ListTodo, Tags, User, Paperclip, MessageSquare,
} from "@gorth-com/primitive/cores/lucide"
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

export const overviewTrafficChartConfig = {
  visitors: {
    label: "Visitors",
  },
  desktop: {
    label: "Desktop",
    color: "var(--primary)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--primary)",
  },
} as const;

export const overviewDocumentChartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--primary)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--primary)",
  },
} as const;

export const overviewReviewerOptions = ["Eddie Lake", "Jamik Tashpulatov"].map(
  (value) => ({
    label: value,
    value,
  }),
);

export const overviewVisitorRangeOptions = [
  { value: "90d", label: "Last 3 months" },
  { value: "30d", label: "Last 30 days" },
  { value: "7d", label: "Last 7 days" },
];

export const overviewViewOptions = [
  { label: "Outline", value: "outline" },
  { label: "Past Performance", value: "past-performance" },
  { label: "Key Personnel", value: "key-personnel" },
  { label: "Focus Documents", value: "focus-documents" },
];

export const overviewDocumentTypeOptions = [
  { label: "Table of Contents", value: "Table of Contents" },
  { label: "Executive Summary", value: "Executive Summary" },
  {
    label: "Technical Approach",
    value: "Technical Approach",
  },
  { label: "Design", value: "Design" },
  { label: "Capabilities", value: "Capabilities" },
  { label: "Focus Documents", value: "Focus Documents" },
  { label: "Narrative", value: "Narrative" },
  { label: "Cover Page", value: "Cover Page" },
];

export const overviewDocumentStatusOptions = [
  { label: "Done", value: "Done" },
  { label: "In Progress", value: "In Progress" },
  { label: "Not Started", value: "Not Started" },
];

export const overviewDocumentReviewerOptions = [
  { label: "Eddie Lake", value: "Eddie Lake" },
  { label: "Jamik Tashpulatov", value: "Jamik Tashpulatov" },
  { label: "Emily Whalen", value: "Emily Whalen" },
];

export const taskStatuses = [
  { value: "backlog", label: "Backlog", icon: HelpCircle },
  { value: "todo", label: "Todo", icon: Circle },
  { value: "in progress", label: "In Progress", icon: Timer },
  { value: "done", label: "Done", icon: CircleCheck },
  { value: "canceled", label: "Canceled", icon: CircleOff },
] as const;
export const taskPriorities = [
  { value: "low", label: "Low", icon: ArrowDown },
  { value: "medium", label: "Medium", icon: ArrowRight },
  { value: "high", label: "High", icon: ArrowUp },
] as const;

export const calendarViews = [
  { value: "dayGridMonth", label: "Month" },
  { value: "timeGridWeek", label: "Week" },
  { value: "timeGridDay", label: "Day" },
];

export const calendarOptions = [
  { value: "all", label: "All calendars" },
  { value: "work", label: "Work" },
  { value: "personal", label: "Personal" },
  { value: "team", label: "Team" },
  { value: "focus", label: "Focus time" },
];

export const statusIcons: Record<ColumnId, LucideIcon> = {
  ideas: CircleDashed,
  planned: Circle,
  building: CircleDot,
  qa: CircleEllipsis,
  shipped: CircleCheck,
};

export const priorityBadgeConfig: Record<
  TaskPriority,
  { icon: LucideIcon; variant: "destructive" | "secondary"; className: string }
> = {
  High: {
    icon: Flame,
    variant: "destructive",
    className: "border-transparent",
  },
  Low: {
    icon: Minus,
    variant: "secondary",
    className:
      "bg-slate-500/10 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  },
  Medium: {
    icon: ChevronUp,
    variant: "secondary",
    className:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
};

export const tagTones: Record<TaskTeam, string> = {
  Backend: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  Data: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Design: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
  Docs: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  "Finance Ops": "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  Platform: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  Product: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  QA: "bg-red-500/10 text-red-700 dark:text-red-300",
  Security: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
};
export const kanbanHeaderIcons: Record<string, typeof ListTodo> = {
  title: ListTodo,
  status: CircleCheck,
  priority: Flame,
  team: Tags,
  owner: User,
  dueDate: CalendarDays,
};
export const kanbanInsightIcons: Record<TaskInsightLabel, LucideIcon> = {
  Attachments: Paperclip,
  Comments: MessageSquare,
  Documents: FileText,
};

export const taskLabels = [
  {
    value: "bug",
    label: "Bug",
  },
  {
    value: "feature",
    label: "Feature",
  },
  {
    value: "documentation",
    label: "Documentation",
  },
];


export const taskStatusStyles: Record<string, string> = {
  backlog: "border-muted-foreground/20 bg-muted text-muted-foreground",
  todo: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  "in progress":
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  done: "border-green-500/20 bg-green-500/10 text-green-700 dark:text-green-300",
  canceled: "border-muted-foreground/20 bg-muted text-muted-foreground",
};
export const invoiceDateFields: Array<{
  id: string;
  label: string;
  name: "issuedDate" | "paymentDueDate";
}> = [
  {
    id: "issued-date",
    label: "Issued Date",
    name: "issuedDate",
  },
  {
    id: "payment-due-date",
    label: "Due Date",
    name: "paymentDueDate",
  },
];
