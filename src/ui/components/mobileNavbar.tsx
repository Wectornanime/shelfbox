import clsx from "clsx";
import { NavLink, useLocation } from "react-router-dom";

import { siteConfig } from "@/app/config/site";
import { CollectionsIcon, GalleryIcon, WishlistIcon } from "@/ui/icons";

const NAV_ICONS = {
  collections: CollectionsIcon,
  gallery: GalleryIcon,
  wishlist: WishlistIcon,
} as const;

export default function MobileNavbar() {
  const { pathname } = useLocation();
  const isCollectionRoute = pathname.startsWith("/collections");

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-4 left-1/2 z-40 flex w-[70%] max-w-[18rem] -translate-x-1/2 justify-center gap-1.5 rounded-xl bg-gray-600 p-1.5 shadow-lg"
    >
      {siteConfig.navMenuItems.map((item) => {
        const Icon = NAV_ICONS[item.icon as keyof typeof NAV_ICONS];

        return (
          <NavLink
            key={item.href}
            aria-label={item.label}
            className={({ isActive }) =>
              clsx(
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors",
                isActive
                  ? "bg-white/15 text-white"
                  : "text-white/70 hover:text-white",
              )
            }
            end={item.href === "/" ? !isCollectionRoute : undefined}
            to={item.href}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
