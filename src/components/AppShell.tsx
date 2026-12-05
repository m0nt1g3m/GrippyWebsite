"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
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

  const openCount = todos.filter((todo) => !todo.is_completed).length;

  async function handleLogout() {
    try {
      await logout();
      toast("Signed out. See you soon.");
      router.replace("/login");
    } catch {
      toast("Could not sign out. Please try again.", "error");
    }
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <Brand />
            <ThemeToggle />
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

      <header className="mobile-bar">
        <Brand />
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
