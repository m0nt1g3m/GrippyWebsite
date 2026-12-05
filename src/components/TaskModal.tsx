"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { Todo, TodoInput } from "@/lib/types";
import { Icon } from "./Icon";

type TaskModalProps = {
  todo?: Todo | null;
  onClose: () => void;
  onSave: (input: TodoInput) => Promise<void>;
};

export function TaskModal({ todo, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState(todo?.title ?? "");
  const [content, setContent] = useState(todo?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const contentId = useId();
  const headingId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) inputRef.current?.focus();
  }, [mounted]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, saving]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError("Give your task a title.");
      inputRef.current?.focus();
      return;
    }

    if (!trimmedContent) {
      setError("Add a short note so future-you knows what this is about.");
      return;
    }

    setSaving(true);
    try {
      await onSave({ title: trimmedTitle, content: trimmedContent });
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the task.");
    } finally {
      setSaving(false);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={headingId}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">{todo ? "Edit task" : "New task"}</span>
            <h2 id={headingId}>{todo ? "Tune the details." : "What needs doing?"}</h2>
          </div>
          <button
            type="button"
            className="icon-button modal-close"
            onClick={onClose}
            aria-label="Close"
            disabled={saving}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field-label" htmlFor={titleId}>
              Title
            </label>
            <div className="field-control">
              <input
                ref={inputRef}
                id={titleId}
                className="field-input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={255}
                placeholder="Prepare the Monday demo"
                disabled={saving}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor={contentId}>
              Notes
            </label>
            <div className="field-control field-control-textarea">
              <textarea
                id={contentId}
                className="field-input field-textarea"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={5}
                placeholder="Slides, talking points, and a quick rehearsal."
                disabled={saving}
              />
            </div>
          </div>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-dark" disabled={saving}>
              {saving ? <span className="spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
              {saving ? "Saving" : todo ? "Save changes" : "Add task"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
