"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useAppearance } from "@/context/AppearanceContext";

type SidebarContextType = {
  isOpen: boolean; // mobile overlay
  setIsOpen: (open: boolean) => void;
  isCollapsed: boolean; // desktop icon-only mode
  isMounted: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
};

const SidebarContext = createContext<SidebarContextType | null>(null);

const AUTO_RAIL_MEDIA_QUERY = "(max-width: 1279px)";

export const SidebarProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [autoCollapsed, setAutoCollapsed] = useState(false);
  const pathname = usePathname();
  const { sidebarStyle, setSidebarStyle, mounted } = useAppearance();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const media = window.matchMedia(AUTO_RAIL_MEDIA_QUERY);
    const sync = () => setAutoCollapsed(media.matches);
    sync();

    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (isOpen) setIsOpen(false);
  }

  const isCollapsed = !mounted
    ? false
    : sidebarStyle === "rail"
      ? true
      : sidebarStyle === "expanded"
        ? false
        : autoCollapsed;

  const setIsCollapsed = useCallback(
    (collapsed: boolean) => {
      setSidebarStyle(collapsed ? "rail" : "expanded");
    },
    [setSidebarStyle],
  );

  const toggleCollapsed = useCallback(() => {
    setSidebarStyle(isCollapsed ? "expanded" : "rail");
  }, [isCollapsed, setSidebarStyle]);

  return (
    <SidebarContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isCollapsed,
        isMounted: mounted,
        setIsCollapsed,
        toggleCollapsed,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = (): SidebarContextType => {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider");
  return ctx;
};
