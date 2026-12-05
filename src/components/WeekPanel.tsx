"use client";

import Link from "next/link";
import { dateKey, monthShort, sameDay, weekdayShort } from "@/lib/dates";
import { themeStyle } from "@/lib/palette";
import { useTodos } from "@/lib/todos";
import type { Todo } from "@/lib/types";
import { Icon } from "./Icon";

type WeekPanelProps = {
  days: Date[];
  todos: Todo[];
  today: Date | null;
};

export function WeekPanel({ days, todos, today }: WeekPanelProps) {
  const { themeFor } = useTodos();
  const counts = new Map<string, number>();
  const firstByDay = new Map<string, Todo>();

  for (const todo of todos) {
    const key = dateKey(new Date(todo.created_at));
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!firstByDay.has(key)) firstByDay.set(key, todo);
  }

  const total = todos.length;
  const done = todos.filter((todo) => todo.is_completed).length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <aside className="week-panel" aria-label="This week">
      <div className="week-panel-head">
        <div>
          <span className="eyebrow">This week</span>
          <h2>{today ? monthShort(today) : "—"}</h2>
        </div>
        <Link href="/calendar" className="week-link" aria-label="Open calendar">
          <Icon name="arrow-up-right" size={17} />
        </Link>
      </div>

      <div className="week-list">
        {days.map((day) => {
          const key = dateKey(day);
          const count = counts.get(key) ?? 0;
          const active = today ? sameDay(day, today) : false;
          const first = firstByDay.get(key);
          const theme = first ? themeFor(first.id) : null;

          return (
            <Link
              key={key}
              href="/calendar"
              className={`week-day${count > 0 ? " has-tasks" : ""}${active ? " is-today" : ""}`}
              style={count > 0 && theme ? themeStyle(theme) : undefined}
            >
              <span className="week-day-name">{weekdayShort(day)}</span>
              <span className="week-day-number">{day.getDate()}</span>
              <span className="week-day-count">
                {count > 0 ? `${count} ${count === 1 ? "task" : "tasks"}` : "clear"}
              </span>
              {active ? <span className="week-day-dot" aria-label="Today" /> : null}
            </Link>
          );
        })}
      </div>

      <div className="week-progress">
        <div className="week-progress-row">
          <span className="eyebrow">All tasks</span>
          <strong>{progress}%</strong>
        </div>
        <div className="progress-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p>
          {done} of {total} done. Keep going.
        </p>
      </div>
    </aside>
  );
}
