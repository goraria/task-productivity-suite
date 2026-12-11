import {
  Bolt,
  LayoutDashboard,
  Globe,
  Server,
  Clock,
  Download,
  History,
  Home,
  KeySquare,
  LifeBuoy,
  ListVideo,
  LogIn,
  Music,
  Newspaper,
  Rocket,
  Send,
  SportShoe,
  SquareUser,
  ThumbsUp,
} from "@gorth-com/primitive/cores/lucide";
import { secondary, serviceSettingsNavigation, tertiary } from "@/utils/settings-navigation";

export const appGlobal = { name: "GorTou" }

export const publicPrefixes = ["/demo", "/lab"] as const

export const mainSidebar = {
  // user: {
  //   name: "japtor",
  //   email: "japtor@gorth.org",
  //   avatar: "/avatar/waddles.jpeg",
  // },
  route: "/",
  role: "main",
  brand: {
    name: appGlobal.name,
    logo: "/brand/sidebar.svg",
  },
  // teams: [
  //   {
  //     name: "Gorth Inc.",
  //     logo: GalleryVerticalEnd,
  //     plan: "Enterprise",
  //   },
  //   {
  //     name: "Goraria Corp.",
  //     logo: AudioWaveform,
  //     plan: "Startup",
  //   },
  //   {
  //     name: "Waddles Corp.",
  //     logo: Command,
  //     plan: "Free",
  //   },
  // ],
  navMain: [
    {
      title: "Home",
      url: "/",
      icon: Home,
      isActive: true,
    },
    {
      title: "Your channel",
      url: "/channel",
      icon: SquareUser,
      isActive: true,
    },
    {
      title: "History",
      url: "#",
      icon: History,
      isActive: true,
      items: [
        {
          title: "General",
          url: "/feed/history",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
    {
      title: "Playlists",
      url: "/feed/playlist",
      icon: ListVideo,
      isActive: true,
    },
    {
      title: "Watch later",
      url: "/playlist?list=later",
      icon: Clock,
      isActive: true,
    },
    {
      title: "Liked videos",
      url: "/playlist?list=like",
      icon: ThumbsUp,
      isActive: true,
    },
    {
      title: "Downloads",
      url: "/feed/download",
      icon: Download,
      isActive: true,
    },
  ],
  navSecondary: [
    {
      title: "Your videos",
      url: "/profile/video",
      icon: SquareUser,
      isActive: true,
    },
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
  projects: [
    {
      name: "Music",
      url: "/explore/music",
      icon: Music,
    },
    {
      name: "Gaming",
      url: "/explore/gaming",
      icon: Rocket,
    },
    {
      name: "News",
      url: "/explore/news",
      icon: Newspaper,
    },
    {
      name: "Sports",
      url: "/explore/sport",
      icon: SportShoe,
    },
  ],
  navDropdown: tertiary,
  navSignal: [
    {
      title: "Sign In",
      url: "/sign-in",
      icon: LogIn,
    },
    {
      title: "Sign Up",
      url: "/sign-up",
      icon: KeySquare,
    },
  ],
}

export const dashboardSidebar = {
  brand: { name: appGlobal.name, logo: "/brand/sidebar.svg" },
  navSecondary: secondary,
  navDropdown: tertiary,
  navSignal: [],
  projects: [],
};

export const roleSidebars = {
  user: { ...dashboardSidebar, navMain: [{ title: "Dashboard", url: "/user", icon: LayoutDashboard }] },
  vice: { ...dashboardSidebar, navMain: [{ title: "Dashboard", url: "/vice", icon: LayoutDashboard }] },
};

export const adminSidebar = {
  ...dashboardSidebar,
  navMain: [
    { title: "Administration", url: "/admin", icon: LayoutDashboard },
    { title: "External origins", url: "/admin/external-origin", icon: Globe },
    { title: "Services", url: "/admin/service", icon: Server },
  ],
};

export const settingsSidebar = {
  ...dashboardSidebar,
  navMain: [{ title: "General", url: "/settings", icon: Bolt }, ...serviceSettingsNavigation],
};
