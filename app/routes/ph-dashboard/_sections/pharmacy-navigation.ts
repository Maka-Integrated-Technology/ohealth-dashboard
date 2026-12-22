import {
  BarChart3,
  Bell,
  Building2,
  FileText,
  LayoutDashboard,
  Pill,
  Settings,
  ShoppingCart,
  Wallet,
} from "lucide-react";

import type { SidebarItem } from "~/components/shared/sidebar";

export const PHARMACY_SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/pharmacy", icon: LayoutDashboard },
  { label: "Medicines", href: "/pharmacy/medicines", icon: Pill },
  { label: "Prescriptions", href: "/pharmacy/prescriptions", icon: FileText },
  { label: "Earnings", href: "/pharmacy/earnings", icon: Wallet },
  { label: "Orders", href: "/pharmacy/orders", icon: ShoppingCart },
  { label: "Notifications", href: "/pharmacy/notifications", icon: Bell },
  {
    label: "Reports and Analytics",
    href: "/pharmacy/reports",
    icon: BarChart3,
  },
  { label: "Pharmacy Profile", href: "/pharmacy/profile", icon: Building2 },
  { label: "Settings", href: "/pharmacy/settings", icon: Settings },
];
