"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createTodoRequest,
  deleteTodoRequest,
  listTodos,
  updateTodoRequest,
} from "./api";
import { CARD_THEMES, themeForId, type CardTheme } from "./palette";
import type { Todo, TodoInput } from "./types";

type TodosContextValue = {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  themeFor: (id: string) => CardTheme;
  refresh: () => Promise<void>;
  createTodo: (input: TodoInput) => Promise<Todo>;
  updateTodo: (todo: Todo, input: TodoInput) => Promise<Todo>;
  toggleTodo: (todo: Todo) => Promise<Todo>;
  deleteTodo: (todo: Todo) => Promise<void>;
};

const TodosContext = createContext<TodosContextValue | null>(null);
const THEME_STORAGE_KEY = "grippy.todo-themes";

type ThemeMap = Record<string, number>;

function readThemeMap(): ThemeMap {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const result: ThemeMap = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
        result[id] = value % CARD_THEMES.length;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function assignThemes(current: ThemeMap, items: Todo[]): ThemeMap {
  const next = { ...current };
  const usage = new Array(CARD_THEMES.length).fill(0) as number[];

  for (const todo of items) {
    const index = next[todo.id];
    if (typeof index === "number") {
      usage[index] += 1;
    }
  }

  let changed = false;

  for (const todo of items) {
    if (typeof next[todo.id] === "number") continue;

    let best = 0;
    for (let index = 1; index < usage.length; index += 1) {
      if (usage[index] < usage[best]) best = index;
    }

    next[todo.id] = best;
    usage[best] += 1;
    changed = true;
  }

  if (!changed) return current;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage can be unavailable; the in-memory map still works.
  }

  return next;
}

function replaceTodo(items: Todo[], next: Todo) {
  return items.map((item) => (item.id === next.id ? next : item));
}

export function TodosProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [themeMap, setThemeMap] = useState<ThemeMap>(() =>
    typeof window === "undefined" ? {} : readThemeMap(),
  );

  useEffect(() => {
    setThemeMap((current) => assignThemes(current, todos));
  }, [todos]);

  const themeFor = useCallback(
    (id: string) => {
      const index = themeMap[id];
      return typeof index === "number" && CARD_THEMES[index]
        ? CARD_THEMES[index]
        : themeForId(id);
    },
    [themeMap],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listTodos();
      setTodos(items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createTodo = useCallback(async (input: TodoInput) => {
    const created = await createTodoRequest(input);
    setTodos((current) => [created, ...current]);
    return created;
  }, []);

  const updateTodo = useCallback(async (todo: Todo, input: TodoInput) => {
    const previous = todo;
    const optimistic: Todo = {
      ...todo,
      ...input,
      updated_at: new Date().toISOString(),
    };

    setTodos((current) => replaceTodo(current, optimistic));

    try {
      const updated = await updateTodoRequest(todo.id, {
        ...input,
        is_completed: todo.is_completed,
      });
      setTodos((current) => replaceTodo(current, updated));
      return updated;
    } catch (cause) {
      setTodos((current) => replaceTodo(current, previous));
      throw cause;
    }
  }, []);

  const toggleTodo = useCallback(async (todo: Todo) => {
    const previous = todo;
    const optimistic: Todo = {
      ...todo,
      is_completed: !todo.is_completed,
      updated_at: new Date().toISOString(),
    };

    setTodos((current) => replaceTodo(current, optimistic));

    try {
      const updated = await updateTodoRequest(todo.id, {
        title: todo.title,
        content: todo.content,
        is_completed: !todo.is_completed,
      });
      setTodos((current) => replaceTodo(current, updated));
      return updated;
    } catch (cause) {
      setTodos((current) => replaceTodo(current, previous));
      throw cause;
    }
  }, []);

  const deleteTodo = useCallback(async (todo: Todo) => {
    setTodos((current) => current.filter((item) => item.id !== todo.id));

    try {
      await deleteTodoRequest(todo.id);
    } catch (cause) {
      setTodos((current) => {
        if (current.some((item) => item.id === todo.id)) return current;
        return [todo, ...current];
      });
      throw cause;
    }
  }, []);

  const value = useMemo<TodosContextValue>(
    () => ({
      todos,
      loading,
      error,
      themeFor,
      refresh,
      createTodo,
      updateTodo,
      toggleTodo,
      deleteTodo,
    }),
    [
      todos,
      loading,
      error,
      themeFor,
      refresh,
      createTodo,
      updateTodo,
      toggleTodo,
      deleteTodo,
    ],
  );

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodosContext);
  if (!context) {
    throw new Error("useTodos must be used inside TodosProvider");
  }
  return context;
}
