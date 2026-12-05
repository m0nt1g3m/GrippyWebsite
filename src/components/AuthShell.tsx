"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Brand } from "./Brand";
import { Splash } from "./Splash";
import { ThemeToggle } from "./ThemeToggle";

type AuthShellProps = {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({ eyebrow, title, subtitle, children, footer }: AuthShellProps) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  if (status === "loading") {
    return <Splash label="Checking your session" />;
  }

  if (status === "authenticated") {
    return <Splash label="Taking you home" />;
  }

  return (
    <main className="auth">
      <section className="auth-visual" aria-label="Grippy preview">
        <div className="auth-visual-glow" aria-hidden="true" />
        <div className="auth-visual-top">
          <Brand tone="light" href={null} />
          <span className="auth-badge">Todo, but calmer</span>
        </div>

        <div className="auth-visual-copy">
          <span className="eyebrow eyebrow-light">Plan less. Do more.</span>
          <h2>
            Make room
            <br />
            for what matters.
          </h2>
          <p>Capture the day in four soft colors. Keep the noise out.</p>
        </div>

        <div className="auth-cards" aria-hidden="true">
          <div className="auth-date-card">
            <span>Tue</span>
            <strong>13</strong>
            <em>DEC</em>
          </div>
          <div className="auth-task-card auth-card-amber">
            <span className="auth-task-time">3:00 PM</span>
            <strong>You have a meeting</strong>
            <span className="auth-task-pill">30 min</span>
          </div>
          <div className="auth-task-card auth-card-rose">
            <span className="auth-task-time">4:30 PM</span>
            <strong>Design review</strong>
            <span className="auth-task-pill">45 min</span>
          </div>
          <div className="auth-task-card auth-card-teal">
            <span className="auth-task-time">6:00 PM</span>
            <strong>Evening walk</strong>
            <span className="auth-task-pill">20 min</span>
          </div>
        </div>

      </section>

      <section className="auth-panel">
        <div className="auth-panel-tools">
          <ThemeToggle />
        </div>
        <div className="auth-panel-inner">
          <div className="auth-mobile-brand">
            <Brand />
          </div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </section>
    </main>
  );
}
