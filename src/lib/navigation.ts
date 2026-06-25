import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const marketingNav: { title: string; href: string }[] = [
  { title: "How it works", href: "/#how-it-works" },
  { title: "Features", href: "/#features" },
  { title: "Pricing", href: "/#pricing" },
  { title: "FAQ", href: "/#faq" },
];

export const dashboardNav: NavItem[] = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { title: "Scripts", href: "/dashboard/scripts", icon: FileText },
  { title: "Generate", href: "/dashboard/generate", icon: Sparkles },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
];
