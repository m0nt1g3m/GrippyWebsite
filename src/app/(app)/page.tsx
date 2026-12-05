"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { TaskCard } from "@/components/TaskCard";
import { TaskModal } from "@/components/TaskModal";
import { WeekPanel } from "@/components/WeekPanel";
import { useAuth } from "@/lib/auth";
import {
  formatTime,
  formatTimeInZone,
  localTimeZone,
  longDate,
  monthShort,
  weekDays,
  weekdayName,
} from "@/lib/dates";
import { useToast } from "@/lib/toast";
import { useTodos } from "@/lib/todos";
import type { Todo, TodoInput } from "@/lib/types";
import { useNow } from "@/lib/useNow";

type Filter = "all" | "open" | "done";

const FILTER_LABELS: Record<Filter, string> = {
  all: "All",
  open: "Open",
  done: "Done",
};

export default function TodayPage() {
  const { user } = useAuth();
  const { todos, loading, error, refresh, createTodo, updateTodo, toggleTodo, deleteTodo } =
    useTodos();
  const { toast } = useToast();
  const now = useNow(15_000);
  const reference = now ?? new Date();

  const [filter, setFilter] = useState<Filter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);

  const openCount = todos.filter((todo) => !todo.is_completed).length;
  const doneCount = todos.length - openCount;

  const visibleTasks = useMemo(() => {
    const sorted = [...todos].sort((a, b) => {
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    if (filter === "open") return sorted.filter((todo) => !todo.is_completed);
    if (filter === "done") return sorted.filter((todo) => todo.is_completed);
    return sorted;
  }, [todos, filter]);

  const counts: Record<Filter, number> = {
    all: todos.length,
    open: openCount,
    done: doneCount,
  };

  const greeting =
    now === null
      ? "Hello"
      : now.getHours() < 5
        ? "Still up"
        : now.getHours() < 12
          ? "Good morning"
          : now.getHours() < 18
            ? "Good afternoon"
            : "Good evening";

  const week = weekDays(reference);
  const timeZone = now ? localTimeZone() : "";

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(todo: Todo) {
    setEditing(todo);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  async function handleSave(input: TodoInput) {
    if (editing) {
      await updateTodo(editing, input);
      toast("Task updated.", "success");
      return;
    }

    await createTodo(input);
    toast("Task added. One thing at a time.", "success");
  }

  async function handleToggle(todo: Todo) {
    try {
      const updated = await toggleTodo(todo);
      if (updated.is_completed) {
        toast("Done. Nicely played.", "success");
      }
    } catch {
      toast("Could not update that task. Try again.", "error");
    }
  }

  async function handleDelete(todo: Todo) {
    try {
      await deleteTodo(todo);
      toast("Task deleted.");
    } catch {
      toast("Could not delete that task. Try again.", "error");
    }
  }

  async function handleRefresh() {
    await refresh();
    toast("List refreshed.");
  }

  const emptyCopy =
    filter === "done"
      ? {
          title: "Nothing checked off yet.",
          body: "The day is young. Finish one small thing and it will show up here.",
        }
      : filter === "open"
        ? {
            title: "Everything is done.",
            body: "A rare and beautiful sight. Add something new or go take a walk.",
          }
        : {
            title: "Your day is wide open.",
            body: "Add the first thing on your mind. It does not have to be big.",
          };

  return (
    <div className="page today-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">{now ? longDate(now) : "Today"}</span>
          <h1>
            {greeting}, <span className="page-head-name">{user?.username ?? "friend"}</span>.
          </h1>
        </div>
        <div className="page-head-actions">
          <button
            type="button"
            className="icon-button refresh-button"
            onClick={handleRefresh}
            aria-label="Refresh tasks"
            title="Refresh tasks"
          >
            <Icon name="refresh" size={18} />
          </button>
          <button type="button" className="btn btn-dark" onClick={openCreate}>
            <Icon name="plus" size={17} />
            New task
          </button>
        </div>
      </header>

      <section className="hero-card" aria-label="Today at a glance">
        <div className="hero-date">
          <span className="eyebrow">{now ? weekdayName(now) : "—"}</span>
          <div className="date-lockup">
            <span className="date-day">{now ? now.getDate() : "—"}</span>
            <span className="date-month">{now ? monthShort(now) : ""}</span>
          </div>
        </div>

        <div className="hero-rule" aria-hidden="true" />

        <div className="hero-side">
          <div className="hero-time-row">
            <div className="hero-time-block">
              <span className="eyebrow">
                <span className="live-dot" aria-hidden="true" /> Local time
              </span>
              <strong>{now ? formatTime(now) : "—:—"}</strong>
              <small>{timeZone || "Your timezone"}</small>
            </div>
            <div className="hero-time-block">
              <span className="eyebrow">UTC</span>
              <strong>{now ? formatTimeInZone(now, "UTC") : "—:—"}</strong>
              <small>Coordinated Universal Time</small>
            </div>
          </div>

          <div className="hero-stats">
            <span className="stat-pill">
              <i className="stat-dot stat-dot-amber" aria-hidden="true" />
              {openCount} open
            </span>
            <span className="stat-pill">
              <i className="stat-dot stat-dot-teal" aria-hidden="true" />
              {doneCount} done
            </span>
            <button type="button" className="hero-link" onClick={openCreate}>
              Plan something
              <Icon name="arrow-up-right" size={15} />
            </button>
          </div>
        </div>
      </section>

      <div className="today-grid">
        <section className="tasks-section" aria-labelledby="tasks-heading">
          <div className="section-head">
            <div>
              <span className="eyebrow">Your list</span>
              <h2 id="tasks-heading">Today&apos;s tasks</h2>
            </div>

            <div className="segmented" role="group" aria-label="Filter tasks">
              {(Object.keys(FILTER_LABELS) as Filter[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`segment${filter === value ? " is-active" : ""}`}
                  onClick={() => setFilter(value)}
                  aria-pressed={filter === value}
                >
                  {FILTER_LABELS[value]}
                  <span>{counts[value]}</span>
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="inline-alert" role="alert">
              <Icon name="info" size={18} />
              <span>{error}</span>
              <button type="button" onClick={handleRefresh}>
                Try again
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="task-grid" aria-label="Loading tasks" aria-busy="true">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="task-card skeleton-card" key={index}>
                  <span className="skeleton-line skeleton-chip" />
                  <span className="skeleton-line skeleton-title" />
                  <span className="skeleton-line skeleton-text" />
                  <span className="skeleton-line skeleton-text short" />
                  <span className="skeleton-line skeleton-foot" />
                </div>
              ))}
            </div>
          ) : visibleTasks.length > 0 ? (
            <div className="task-grid">
              {visibleTasks.map((todo) => (
                <TaskCard
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}

              <button type="button" className="task-add-card" onClick={openCreate}>
                <span className="task-add-icon">
                  <Icon name="plus" size={22} />
                </span>
                <span>
                  <strong>Add a task</strong>
                  <small>Something worth doing today</small>
                </span>
              </button>
            </div>
          ) : (
            <div className="empty-tasks">
              <div className="empty-art" aria-hidden="true">
                <span className="empty-card empty-amber" />
                <span className="empty-card empty-rose" />
                <span className="empty-card empty-teal" />
                <span className="empty-plus">
                  <Icon name="plus" size={24} />
                </span>
              </div>
              <h3>{emptyCopy.title}</h3>
              <p>{emptyCopy.body}</p>
              <button type="button" className="btn btn-dark" onClick={openCreate}>
                <Icon name="plus" size={17} />
                Add a task
              </button>
            </div>
          )}
        </section>

        <WeekPanel days={week} todos={todos} today={now} />
      </div>

      {modalOpen ? (
        <TaskModal
          key={editing?.id ?? "new"}
          todo={editing}
          onClose={closeModal}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
