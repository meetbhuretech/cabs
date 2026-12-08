import {
  CalendarCheck,
  CarFront,
  CreditCard,
  Globe,
  IdCard,
  Inbox,
  LayoutDashboard,
  MapPin,
  MessageSquareQuote,
  Image as ImageIcon,
  Route as RouteIcon,
  Settings,
  CircleHelp,
  Tags,
  Users,
  ConciergeBell,
} from "lucide-react";
import type { AdminNavEntry, AdminNavItem } from "@/types/admin";

/**
 * Single source of truth for the admin sidebar, page titles and the list of
 * routes that are reserved for later modules.
 */
export const ADMIN_NAV: AdminNavEntry[] = [
  {
    type: "item",
    item: {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      permission: "dashboard:view",
    },
  },
  {
    type: "item",
    item: {
      label: "Bookings",
      href: "/admin/bookings",
      icon: CalendarCheck,
      permission: "bookings:view",
    },
  },
  {
    type: "item",
    item: {
      label: "Customers",
      href: "/admin/customers",
      icon: Users,
      permission: "customers:view",
    },
  },
  {
    type: "item",
    item: {
      label: "Enquiries",
      href: "/admin/enquiries",
      icon: Inbox,
      permission: "enquiries:view",
    },
  },
  {
    type: "group",
    group: {
      id: "fleet",
      label: "Fleet",
      icon: CarFront,
      items: [
        {
          label: "Vehicles",
          href: "/admin/vehicles",
          icon: CarFront,
          permission: "vehicles:view",
        },
        {
          label: "Categories",
          href: "/admin/vehicle-categories",
          icon: Tags,
          permission: "vehicleCategories:view",
        },
        {
          label: "Drivers",
          href: "/admin/drivers",
          icon: IdCard,
          permission: "drivers:view",
        },
      ],
    },
  },
  {
    type: "item",
    item: {
      label: "Locations",
      href: "/admin/locations",
      icon: MapPin,
      permission: "locations:view",
    },
  },
  {
    type: "item",
    item: {
      label: "Routes",
      href: "/admin/routes",
      icon: RouteIcon,
      permission: "routes:view",
    },
  },
  {
    type: "item",
    item: {
      label: "Payments",
      href: "/admin/payments",
      icon: CreditCard,
      permission: "payments:view",
    },
  },
  {
    type: "group",
    group: {
      id: "content",
      label: "Website Content",
      icon: Globe,
      items: [
        {
          label: "Services",
          href: "/admin/services",
          icon: ConciergeBell,
          permission: "content:view",
        },
        {
          label: "FAQs",
          href: "/admin/faqs",
          icon: CircleHelp,
          permission: "content:view",
        },
        {
          label: "Testimonials",
          href: "/admin/testimonials",
          icon: MessageSquareQuote,
          permission: "content:view",
        },
        {
          label: "Gallery",
          href: "/admin/gallery",
          icon: ImageIcon,
          permission: "content:view",
        },
      ],
    },
  },
  {
    type: "item",
    item: {
      label: "Settings",
      href: "/admin/settings",
      icon: Settings,
      permission: "settings:view",
    },
  },
];


/** Every navigable item, flattened. */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV.flatMap((entry) =>
  entry.type === "item" ? [entry.item] : entry.group.items,
);

/** Routes reserved for modules not yet implemented (catch-all placeholders). */
export const RESERVED_MODULE_SEGMENTS = new Map<
  string,
  { title: string; permission: AdminNavItem["permission"] }
>([["profile", { title: "Profile", permission: "dashboard:view" }]]);

function matches(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isNavItemActive(pathname: string, href: string) {
  return matches(pathname, href);
}

const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  vehicles: "Vehicles",
  bookings: "Bookings",
  customers: "Customers",
  enquiries: "Enquiries",
  "vehicle-categories": "Vehicle Categories",
  drivers: "Drivers",
  locations: "Locations",
  routes: "Routes",
  payments: "Payments",
  services: "Services",
  faqs: "FAQs",
  testimonials: "Testimonials",
  gallery: "Gallery",
  settings: "Settings",
  profile: "Profile",
};

export function getAdminPageTitle(pathname: string): string {
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0];
  if (!segment) return "Dashboard";
  return PAGE_TITLES[segment] ?? RESERVED_MODULE_SEGMENTS.get(segment)?.title ?? "Admin";
}
