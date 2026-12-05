"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { TaskModal } from "@/components/TaskModal";
import { monthMatrix, monthName, dateKey, parseDateKey, weekdayName, relativeDay, formatTime, addMonths, isToday } from "@/lib/dates";
import { themeStyle } from "@/lib/palette";
import { useToast } from "@/lib/toast";
import { useTodos } from "@/lib/todos";
import type { Todo, TodoInput } from "@/lib/types";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarPage() {
  const { todos, loading, error, refresh, createTodo, updateTodo, toggleTodo, themeFor } = useTodos();
  const { toast } = useToast();

  const today = new Date();
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(() => dateKey(today));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, Todo[]>();
    for (const todo of todos) {
      const key = dateKey(new Date(todo.created_at));
      const list = map.get(key);
      if (list) {
        list.push(todo);
      } else {
        map.set(key, [todo]);
      }
    }

    for (const list of map.values()) {
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return map;
  }, [todos]);

  const cells = monthMatrix(viewDate.getFullYear(), viewDate.getMonth());
  const selectedDate = parseDateKey(selectedKey);
  const selectedTodos = grouped.get(selectedKey) ?? [];
  const selectedTheme = selectedTodos.length > 0 ? themeFor(selectedTodos[0].id) : null;
  const selectedIsToday = isToday(selectedDate);

  const monthCount = todos.filter((todo) => {
    const date = new Date(todo.created_at);
    return date.getFullYear() === viewDate.getFullYear() && date.getMonth() === viewDate.getMonth();
  }).length;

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
    toast("Task added to today.", "success");
  }

  async function handleToggle(todo: Todo) {
    try {
      const updated = await toggleTodo(todo);
      if (updated.is_completed) toast("Done. Nicely played.", "success");
    } catch {
      toast("Could not update that task. Try again.", "error");
    }
  }

  function shiftMonth(offset: number) {
    const next = addMonths(viewDate, offset);
    setViewDate(next);

    const now = new Date();
    const isCurrentMonth =
      next.getFullYear() === now.getFullYear() && next.getMonth() === now.getMonth();
    setSelectedKey(isCurrentMonth ? dateKey(now) : dateKey(next));
  }

  function goToday() {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedKey(dateKey(now));
  }

  function selectCell(date: Date, inMonth: boolean) {
    setSelectedKey(dateKey(date));
    if (!inMonth) {
      setViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  }

  async function handleRefresh() {
    await refresh();
    toast("Calendar refreshed.");
  }

  return (
    <div className="page calendar-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Calendar</span>
          <h1>
            {monthName(viewDate)} <span className="head-year">{viewDate.getFullYear()}</span>
          </h1>
          <p className="page-sub">
            {monthCount} {monthCount === 1 ? "task" : "tasks"} captured this month.
          </p>
        </div>
        <div className="page-head-actions">
          <button
            type="button"
            className="icon-button refresh-button"
            onClick={handleRefresh}
            aria-label="Refresh calendar"
            title="Refresh calendar"
          >
            <Icon name="refresh" size={18} />
          </button>
          <div className="month-nav">
            <button
              type="button"
              className="icon-button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <Icon name="chevron-left" size={18} />
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={goToday}>
              Today
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <Icon name="chevron-right" size={18} />
            </button>
          </div>
        </div>
      </header>

      {error ? (
        <div className="inline-alert" role="alert">
          <Icon name="info" size={18} />
          <span>{error}</span>
          <button type="button" onClick={handleRefresh}>
            Try again
          </button>
        </div>
      ) : null}

      <div className="calendar-layout">
        <section className="calendar-card" aria-label={`${monthName(viewDate)} calendar`}>
          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          <div className="calendar-grid" aria-busy={loading}>
            {cells.map((cell) => {
              const items = grouped.get(cell.key) ?? [];
              const theme = items.length > 0 ? themeFor(items[0].id) : null;
              const selected = cell.key === selectedKey;
              const cellIsToday = isToday(cell.date);
              const taskSummary = items.length
                ? `: ${items
                    .slice(0, 2)
                    .map((item) => item.title)
                    .join(", ")}${items.length > 2 ? ` +${items.length - 2} more` : ""}`
                : "";

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`cal-cell${cell.inMonth ? "" : " is-outside"}${items.length > 0 ? " has-tasks" : ""}${selected ? " is-selected" : ""}${cellIsToday ? " is-today" : ""}`}
                  style={theme ? themeStyle(theme) : undefined}
                  onClick={() => selectCell(cell.date, cell.inMonth)}
                  aria-pressed={selected}
                  aria-label={`${cell.date.getDate()} ${monthName(cell.date)}, ${items.length} ${items.length === 1 ? "task" : "tasks"}${taskSummary}`}
                >
                  <span className="cal-cell-top">
                    <span className="cal-day-num">{cell.date.getDate()}</span>
                    {cellIsToday ? <span className="cal-today">today</span> : null}
                  </span>

                  {items.length > 0 ? (
                    <span className="cal-items">
                      {items.slice(0, 2).map((item) => (
                        <span
                          key={item.id}
                          className={`cal-item${item.is_completed ? " is-done" : ""}`}
                        >
                          <i aria-hidden="true" />
                          {item.title}
                        </span>
                      ))}
                      {items.length > 2 ? (
                        <span className="cal-more">+{items.length - 2} more</span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="calendar-loading">
              <span className="spinner" aria-hidden="true" />
              <span>Loading tasks</span>
            </div>
          ) : null}
        </section>

        <aside
          className={`day-panel${selectedTodos.length > 0 ? " has-tasks" : " is-empty"}`}
          style={selectedTheme ? themeStyle(selectedTheme) : undefined}
          aria-label={`Tasks for ${relativeDay(selectedDate)}`}
        >
          <div className="day-panel-head">
            <span className="eyebrow">{relativeDay(selectedDate)}</span>
            <div className="day-panel-date">
              <span className="day-panel-number">{selectedDate.getDate()}</span>
              <span className="day-panel-label">
                <strong>{weekdayName(selectedDate)}</strong>
                <small>
                  {monthName(selectedDate)} {selectedDate.getFullYear()}
                </small>
              </span>
            </div>
          </div>

          <div className="day-panel-list">
            {selectedTodos.length > 0 ? (
              selectedTodos.map((todo) => (
                <div className={`day-task${todo.is_completed ? " is-done" : ""}`} key={todo.id}>
                  <button
                    type="button"
                    className="task-check task-check-small"
                    onClick={() => handleToggle(todo)}
                    aria-pressed={todo.is_completed}
                    aria-label={
                      todo.is_completed
                        ? `Mark "${todo.title}" as open`
                        : `Mark "${todo.title}" as done`
                    }
                  >
                    <Icon name="check" size={13} />
                  </button>

                  <div className="day-task-text">
                    <strong>{todo.title}</strong>
                    <span>{todo.content}</span>
                  </div>

                  <div className="day-task-side">
                    <time>{formatTime(new Date(todo.created_at))}</time>
                    <button
                      type="button"
                      className="day-task-edit"
                      onClick={() => openEdit(todo)}
                      aria-label={`Edit "${todo.title}"`}
                      title="Edit task"
                    >
                      <Icon name="pencil" size={14} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="day-empty">
                <span className="day-empty-mark" aria-hidden="true">
                  <Icon name="sun" size={22} />
                </span>
                <p>No tasks captured this day.</p>
                <small>Pick another day or add something today.</small>
              </div>
            )}
          </div>

          {selectedIsToday ? (
            <button type="button" className="btn btn-dark btn-block" onClick={openCreate}>
              <Icon name="plus" size={17} />
              Add a task
            </button>
          ) : (
            <p className="day-note">
              <Icon name="info" size={15} />
              Tasks are grouped by the day they were created.
            </p>
          )}
        </aside>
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
