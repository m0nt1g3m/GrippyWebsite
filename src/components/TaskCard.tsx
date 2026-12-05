"use client";

import { useEffect, useState } from "react";
import { formatTime } from "@/lib/dates";
import { themeStyle } from "@/lib/palette";
import { useTodos } from "@/lib/todos";
import type { Todo } from "@/lib/types";
import { Icon } from "./Icon";

type TaskCardProps = {
  todo: Todo;
  onToggle: (todo: Todo) => Promise<void>;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => Promise<void>;
};

export function TaskCard({ todo, onToggle, onEdit, onDelete }: TaskCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { themeFor } = useTodos();
  const theme = themeFor(todo.id);

  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 3200);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  async function handleToggle() {
    if (busy) return;
    setBusy(true);
    try {
      await onToggle(todo);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    if (busy) return;
    setBusy(true);
    try {
      await onDelete(todo);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  const created = new Date(todo.created_at);

  return (
    <article
      className={`task-card${todo.is_completed ? " is-done" : ""}${busy ? " is-busy" : ""}`}
      style={themeStyle(theme)}
    >
      <span className="task-card-shape" aria-hidden="true" />

      <div className="task-card-top">
        <button
          type="button"
          className="task-check"
          onClick={handleToggle}
          aria-pressed={todo.is_completed}
          aria-label={todo.is_completed ? `Mark "${todo.title}" as open` : `Mark "${todo.title}" as done`}
          disabled={busy}
        >
          <Icon name="check" size={16} />
        </button>
        <span className="task-chip">{todo.is_completed ? "Done" : "Open"}</span>
      </div>

      <div className="task-card-body">
        <h3>{todo.title}</h3>
        <p>{todo.content}</p>
      </div>

      <div className="task-card-foot">
        <span className="task-time">
          <Icon name="clock" size={14} />
          Added {formatTime(created)}
        </span>

        <div className="task-actions">
          <button
            type="button"
            className="task-action"
            onClick={() => onEdit(todo)}
            aria-label={`Edit "${todo.title}"`}
            title="Edit task"
            disabled={busy}
          >
            <Icon name="pencil" size={16} />
          </button>
          <button
            type="button"
            className={`task-action task-action-delete${confirming ? " is-confirming" : ""}`}
            onClick={handleDelete}
            aria-label={confirming ? `Confirm deleting "${todo.title}"` : `Delete "${todo.title}"`}
            title={confirming ? "Click again to delete" : "Delete task"}
            disabled={busy}
          >
            {confirming ? <span>Delete?</span> : <Icon name="trash" size={16} />}
          </button>
        </div>
      </div>
    </article>
  );
}
