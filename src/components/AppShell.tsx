"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useTodos } from "@/lib/todos";
import { useToast } from "@/lib/toast";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import { Icon, type IconName } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Today", icon: "sun" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/profile", label: "Profile", icon: "user" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { todos } = useTodos();
  const { toast } = useToast();
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const openCount = todos.filter((todo) => !todo.is_completed).length;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const sync = () => {
      setIsMobile(media.matches);
      setSidebarOpen(!media.matches);
    };

    sync();
    media.addEventListener("change", sync);

    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [pathname, isMobile]);

  useEffect(() => {
    if (!isMobile || !sidebarOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMobile, sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  async function handleLogout() {
    try {
      await logout();
      toast("Signed out. See you soon.");
      router.replace("/login");
    } catch {
      toast("Could not sign out. Please try again.", "error");
    }
  }

  const shellClass = [
    "shell",
    !isMobile && !sidebarOpen ? "shell-sidebar-collapsed" : "",
    isMobile && sidebarOpen ? "shell-mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const sidebarToggleLabel = isMobile ? "Close menu" : "Hide sidebar";

  return (
    <div className={shellClass}>
      {isMobile && sidebarOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      ) : null}

      <aside
        id="app-sidebar"
        className="sidebar"
        aria-hidden={!sidebarOpen ? true : undefined}
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <Brand />
            <div className="sidebar-actions">
              <ThemeToggle />
              <button
                type="button"
                className="icon-button sidebar-toggle"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-label={sidebarToggleLabel}
                title={sidebarToggleLabel}
                aria-controls="app-sidebar"
                aria-expanded={sidebarOpen}
              >
                <Icon name={isMobile ? "x" : "menu"} size={18} />
              </button>
            </div>
          </div>
          <p className="sidebar-tag">A quieter way to get things done.</p>
        </div>

        <nav className="side-nav" aria-label="Primary navigation">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`side-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {item.href === "/" && openCount > 0 ? (
                  <span className="side-badge">{openCount}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-focus">
          <div className="focus-dots" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <p>One thing at a time.</p>
          <span className="focus-note">Small steps still move you forward.</span>
        </div>

        {user ? (
          <div className="side-user-row">
            <Link href="/profile" className="side-user">
              <Avatar name={user.username} src={user.avatar_url} size={36} />
              <span className="side-user-text">
                <strong>{user.username}</strong>
                <small>{user.email}</small>
              </span>
            </Link>
            <button
              type="button"
              className="icon-button side-logout"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        ) : null}
      </aside>

      {!isMobile && !sidebarOpen ? (
        <header className="desktop-bar">
          <div className="bar-brand-group">
            <button
              type="button"
              className="icon-button bar-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Show sidebar"
              title="Show sidebar"
              aria-controls="app-sidebar"
              aria-expanded={false}
            >
              <Icon name="menu" size={18} />
            </button>
            <Brand />
          </div>
          <div className="mobile-bar-actions">
            <ThemeToggle />
            {user ? (
              <Link href="/profile" className="mobile-avatar" aria-label="Open profile">
                <Avatar name={user.username} src={user.avatar_url} size={34} />
              </Link>
            ) : null}
          </div>
        </header>
      ) : null}

      <header className="mobile-bar">
        <div className="bar-brand-group">
          <button
            type="button"
            className="icon-button bar-menu"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            title={sidebarOpen ? "Close menu" : "Open menu"}
            aria-controls="app-sidebar"
            aria-expanded={sidebarOpen}
          >
            <Icon name="menu" size={18} />
          </button>
          <Brand />
        </div>
        <div className="mobile-bar-actions">
          <ThemeToggle />
          {user ? (
            <Link href="/profile" className="mobile-avatar" aria-label="Open profile">
              <Avatar name={user.username} src={user.avatar_url} size={34} />
            </Link>
          ) : null}
        </div>
      </header>

      <main className="main">{children}</main>

      <nav className="mobile-nav" aria-label="Primary navigation">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`mobile-nav-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span className="mobile-nav-icon">
                <Icon name={item.icon} size={20} />
                {item.href === "/" && openCount > 0 ? (
                  <span className="mobile-badge">{openCount}</span>
                ) : null}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
